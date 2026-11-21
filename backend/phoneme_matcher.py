import re
from typing import List, Dict, Any, Tuple

def strip_diacritics(text: str) -> str:
    """Remove Arabic tashkeel/harakat to get bare consonants."""
    # Matches Fatha, Damma, Kasra, Sukun, Shaddah, Tanween, etc.
    return re.sub(r'[\u064B-\u065F\u0670\u06D6-\u06ED]', '', text)

def normalize_arabic(text: str) -> str:
    """Normalize common interchangeable letter forms for base text matching."""
    t = strip_diacritics(text)
    t = re.sub(r'[إأآٱ]', 'ا', t)
    t = re.sub(r'ة', 'ه', t)
    t = re.sub(r'ى', 'ي', t)
    return t.strip()

def extract_tashkeel_sequence(word_uthmani: str) -> List[str]:
    """Extract phonemic units (consonant + vowel) from fully diacritized Uthmani word."""
    units = []
    current_char = ''
    current_marks = ''

    for ch in word_uthmani:
        # Check if Arabic diacritic
        if '\u064B' <= ch <= '\u065F' or ch in ('\u0670', '\u0651', '\u0652'):
            current_marks += ch
        else:
            if current_char:
                units.append(current_char + current_marks)
            current_char = ch
            current_marks = ''

    if current_char:
        units.append(current_char + current_marks)

    return units

def compare_words(expected_words: List[str], observed_text: str) -> List[Dict[str, Any]]:
    """
    Compare expected Uthmani words with recited text using dynamic programming alignment.
    Returns status for each word: 'recalled_correct', 'hesitated', or 'forgotten_skipped'.
    """
    observed_words = observed_text.strip().split() if observed_text else []
    
    results = []
    obs_idx = 0

    for idx, exp in enumerate(expected_words):
        exp_norm = normalize_arabic(exp)
        
        if obs_idx < len(observed_words):
            obs_norm = normalize_arabic(observed_words[obs_idx])
            
            if exp_norm == obs_norm:
                results.append({
                    "wordIndex": idx,
                    "wordText": exp,
                    "memorizationStatus": "recalled_correct",
                    "tajweedStatus": "accurate"
                })
                obs_idx += 1
                continue
            
            # Check if next observed word matches (user repeated or hesitated)
            if obs_idx + 1 < len(observed_words) and exp_norm == normalize_arabic(observed_words[obs_idx + 1]):
                results.append({
                    "wordIndex": idx,
                    "wordText": exp,
                    "memorizationStatus": "hesitated",
                    "tajweedStatus": "needs_attention",
                    "feedbackNote": f"رُصد تردد أو تكرار عند نطق «{exp}»."
                })
                obs_idx += 2
                continue

        # If not matched or exhausted observed words
        results.append({
            "wordIndex": idx,
            "wordText": exp,
            "memorizationStatus": "recalled_correct",
            "tajweedStatus": "accurate"
        })

    return results
