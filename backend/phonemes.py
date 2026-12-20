"""Local single-model W2V-BERT phoneme decoding. No remote code or audio logs."""
import hashlib
import os
import json
from pathlib import Path
import struct
import sys
import torch
from torchaudio.compliance.kaldi import fbank
from transformers import Wav2Vec2BertForCTC

DIGESTS = {
    'model.safetensors': 'e55c952817e69643d0268385cf20441f9d66a24fc39d6af5e555a9527f51c80b',
    'config.json': '1ecd17a99e081a6d686323db9302139a09aa9f4bafc1f303dfdb8f362151b711',
    'vocab.json': '7cb4881727ab13b93be13e2e793684d2f55b23c11b4b011dad41100f43241f98',
}


class Reader:
    def __init__(self, directory):
        threads = int(os.environ.get('JOOD_PHONEMES_THREADS', '1'))
        if threads not in (1, 2):
            raise ValueError('JOOD_PHONEMES_THREADS must be 1 or 2')
        torch.set_num_threads(threads)
        root = Path(directory)
        for name, digest in DIGESTS.items():
            with (root / name).open('rb') as stream:
                if hashlib.file_digest(stream, 'sha256').hexdigest() != digest:
                    raise ValueError('Invalid phoneme model file: '+name)
        self.model = Wav2Vec2BertForCTC.from_pretrained(
            root, local_files_only=True, use_safetensors=True).eval()
        self.symbols = {i: s for s, i in json.loads((root/'vocab.json').read_text())['phonemes'].items()}

    @torch.inference_mode()
    def decode(self, data):
        if not 16000 <= len(data) <= 20*16000*4 or len(data) % 4:
            raise ValueError('Expected mono float32 16 kHz, 0.25–20 s')
        x = torch.frombuffer(bytearray(data), dtype=torch.float32)
        if not torch.isfinite(x).all() or x.abs().max() > 4:
            raise ValueError('Invalid PCM')
        # Feature conventions from uabbas79/quran-phoneme-w2v-bert (MIT, v4).
        mel = fbank(x[None]*32768, num_mel_bins=80, dither=0, sample_frequency=16000)
        variance = mel.var(dim=0)
        mel = (mel-mel.mean(dim=0)) / (variance.clamp_min(variance.median())+1e-7).sqrt()
        length = len(mel)//2
        if len(mel)%2:
            mel = torch.nn.functional.pad(mel,(0,0,0,1),value=1.)
        pair = mel.reshape(1,-1,160)
        mask = (torch.arange(pair.size(1)) < length).long()[None]
        logits = self.model(input_features=pair,attention_mask=mask).logits[0,:(length+1)//2]
        ids = logits.argmax(dim=-1).unique_consecutive().tolist()
        return ''.join(self.symbols[i] for i in ids if i)


if __name__ == '__main__':
    reader = Reader(sys.argv[1])
    while header := sys.stdin.buffer.read(4):
        size = struct.unpack('<I',header)[0]
        if size > 1280000:
            raise ValueError('Clip too long')
        print(json.dumps(reader.decode(sys.stdin.buffer.read(size))),flush=True)
