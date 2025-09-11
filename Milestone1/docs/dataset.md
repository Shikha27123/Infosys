# Facial Emotion Dataset

- Source: FER2013 (or RAF-DB / CK+). Document chosen source and license here.
- License: Add license info and link.
- Classes: happy, sad, angry, neutral, surprise, fear, disgust (confirm final list).
- Splits: 70% train, 15% validation, 15% test (stratified).
- Preprocessing: face crop (if needed), grayscale, resize 48x48, normalize [0,1].
- Augmentation (train only): small rotations (±10°), shifts (±10%), zoom (±10%), horizontal flips.

Add class counts after preprocessing:
- Train: counts per class
- Val: counts per class
- Test: counts per class

Notes on quality/imbalance: Write short observations here.
