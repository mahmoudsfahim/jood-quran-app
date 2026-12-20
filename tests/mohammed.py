"""CPU-only inference adapter for the pinned NeMo hybrid checkpoint, batch size 1."""
import hashlib
import math
import tarfile
import json
import sys
import resource
import struct
import torch
import torch.nn.functional as F
import yaml

torch.set_num_threads(1)
torch.set_grad_enabled(False)
path, mode = sys.argv[1:]
with open(path, 'rb') as f:
    if hashlib.file_digest(f, 'sha256').hexdigest() != 'dc3557eea22b25ab5c7af2d8cf01636efd415c4ed417418156e5895056c705d5':
        raise ValueError('Unexpected checkpoint')
with tarfile.open(path) as archive:
    config = yaml.safe_load(archive.extractfile('./model_config.yaml'))
    with archive.extractfile('./model_weights.ckpt') as stream:
        weights = torch.load(stream, weights_only=True, map_location='cpu')
vocab = config['aux_ctc']['decoder']['vocabulary']
blank = len(vocab)


def params(name):
    return weights[name+'.weight'], weights[name+'.bias']


def linear(x, name):
    return F.linear(x, *params(name))


def encode(pcm):
    x = torch.frombuffer(pcm, dtype=torch.float32)
    x = torch.cat([x[:1], x[1:] - .97*x[:-1]])
    spectrum = torch.stft(x, 512, 160, 400, weights['preprocessor.featurizer.window'],
                          pad_mode='constant', return_complex=True)
    mel = (weights['preprocessor.featurizer.fb'] @ spectrum.abs().square() + 2**-24).log()
    mel = mel[:, :, :len(x)//160]
    x = ((mel - mel.mean(2, keepdim=True))/(mel.std(2, keepdim=True)+1e-5)).transpose(1,2).unsqueeze(1)
    for i in (0, 2, 3, 5, 6):
        down = i in (0, 2, 5)
        x = F.conv2d(x, *params('encoder.pre_encode.conv.'+str(i)), stride=2 if down else 1,
                     padding=int(down), groups=256 if i in (2,5) else 1)
        if i in (0,3,6):
            x = x.relu()
    x = linear(x.transpose(1,2).flatten(2)[0], 'encoder.pre_encode.out') * math.sqrt(512)
    n = len(x)
    relative = torch.arange(n-1,-n,-1)[:,None] * torch.exp(-math.log(10000)*torch.arange(0,512,2)/512)
    pe = torch.stack([relative.sin(),relative.cos()],dim=2).flatten(1)
    index = n-1-torch.arange(n)[:,None]+torch.arange(n)[None,:]
    for i in range(17):
        prefix = 'encoder.layers.'+str(i)+'.'

        def norm(y,name):
            return F.layer_norm(y,(512,),*params(prefix+'norm_'+name))

        def feed(y,k):
            block = 'feed_forward'+str(k)
            z = linear(norm(y,block), prefix+block+'.linear1')
            return y + .5*linear(F.silu(z),prefix+block+'.linear2')

        x = feed(x,1)
        z = norm(x,'self_att')
        att = prefix+'self_attn.'
        q,k,v = [linear(z,att+'linear_'+s).reshape(n,8,64) for s in 'qkv']
        p = F.linear(pe,weights[att+'linear_pos.weight']).reshape(-1,8,64)
        ac = torch.einsum('ihd,jhd->hij', q+weights[att+'pos_bias_u'], k)
        bd = torch.einsum('ihd,jhd->hij', q+weights[att+'pos_bias_v'], p)
        scores = (ac + bd.gather(2,index.expand(8,-1,-1))) / 8
        z = torch.einsum('hij,jhd->ihd', scores.softmax(-1), v)
        x = x + linear(z.reshape(n,512),att+'linear_out')
        conv = prefix+'conv.'
        z = norm(x,'conv').T.unsqueeze(0)
        z = F.glu(F.conv1d(z,*params(conv+'pointwise_conv1')),dim=1)
        z = F.conv1d(z,*params(conv+'depthwise_conv'),padding=4,groups=512)
        bn = conv+'batch_norm'
        z = F.batch_norm(z,weights[bn+'.running_mean'],weights[bn+'.running_var'],*params(bn))
        x = x + F.conv1d(F.silu(z),*params(conv+'pointwise_conv2'))[0].T
        x = norm(feed(x,2),'out')
    return x


def tokens(enc):
    if mode == 'ctc':
        w,b = params('ctc_decoder.decoder_layers.0')
        probs, ids = F.linear(enc,w[:,:,0],b).log_softmax(-1).max(-1)
        prev = blank
        for frame, token in enumerate(ids.tolist()):
            if token != blank and token != prev:
                yield frame, token, probs[frame].item()
            prev = token
        return
    h = c = torch.zeros(640)
    embed = weights['decoder.prediction.embed.weight']
    lstm = 'decoder.prediction.dec_rnn.lstm.'

    def predict(inp, h, c):
        gates = sum(F.linear(t, weights[lstm+'weight_'+k+'_l0'], weights[lstm+'bias_'+k+'_l0'])
                    for k,t in [('ih',inp),('hh',h)])
        i,f,g,o = gates.chunk(4)
        c = f.sigmoid()*c+i.sigmoid()*g.tanh()
        return o.sigmoid()*c.tanh(), c

    h,c = predict(torch.zeros(640),h,c)
    pred = linear(h,'joint.pred')
    for frame, e in enumerate(linear(enc,'joint.enc')):
        for _ in range(config['decoding']['greedy']['max_symbols']):
            logits = linear(F.relu(e+pred),'joint.joint_net.2')
            token = int(logits.argmax())
            if token == blank:
                break
            yield frame, token, logits.log_softmax(0)[token].item()
            h,c = predict(embed[token],h,c)
            pred = linear(h,'joint.pred')


def decode(pcm):
    words = []
    pieces = []
    def flush():
        if not pieces:
            return
        text = ''.join(t for _,t,_ in pieces)
        if any('ء'<=ch<='ي' for ch in text):
            words.append(dict(text=text, start=pieces[0][0]*.08, end=(pieces[-1][0]+1)*.08,
                              confidence=math.exp(sum(p for _,_,p in pieces)/len(pieces))))
        pieces.clear()
    for frame, token, logprob in tokens(encode(pcm)):
        piece = vocab[token]
        if piece.startswith('▁'):
            flush()
        if piece != '▁':
            pieces.append((frame,piece.lstrip('▁'),logprob))
    flush()
    return words


while header := sys.stdin.buffer.read(4):
    data = bytearray(sys.stdin.buffer.read(struct.unpack('<I',header)[0]))
    words = decode(data)
    print(json.dumps(dict(words=words,rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),
                     ensure_ascii=False),flush=True)
