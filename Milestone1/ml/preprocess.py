import os
import shutil
from pathlib import Path
from typing import List, Tuple
import random

import cv2
import numpy as np

INPUT_DIR = Path("ml/data/raw")
OUTPUT_DIR = Path("ml/data/processed")
IMG_SIZE = (48, 48)
CLASSES: List[str] = ["angry", "disgust", "fear", "happy", "sad", "surprise", "neutral"]
SPLITS = {"train": 0.7, "val": 0.15, "test": 0.15}

random.seed(42)


def ensure_dirs() -> None:
	for split in ["train", "val", "test"]:
		for cls in CLASSES:
			(Path(OUTPUT_DIR) / split / cls).mkdir(parents=True, exist_ok=True)


def list_images_by_class() -> List[Tuple[str, Path]]:
	pairs: List[Tuple[str, Path]] = []
	for cls in CLASSES:
		class_dir = INPUT_DIR / cls
		if not class_dir.exists():
			print(f"Warning: missing class folder: {class_dir}")
			continue
		for p in class_dir.rglob("*.jpg"):
			pairs.append((cls, p))
		for p in class_dir.rglob("*.png"):
			pairs.append((cls, p))
	return pairs


def preprocess_image(path: Path) -> np.ndarray:
	img = cv2.imread(str(path))
	if img is None:
		raise RuntimeError(f"Failed to read image: {path}")
	gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
	resized = cv2.resize(gray, IMG_SIZE, interpolation=cv2.INTER_AREA)
	normalized = resized.astype(np.float32) / 255.0
	return normalized


def augment_image(img: np.ndarray) -> List[np.ndarray]:
	# light augmentation: flips and small rotations
	augmented: List[np.ndarray] = []
	# horizontal flip
	augmented.append(np.fliplr(img))
	# small rotation +/-10 degrees
	for angle in (-10, 10):
		M = cv2.getRotationMatrix2D((IMG_SIZE[0] / 2, IMG_SIZE[1] / 2), angle, 1.0)
		rot = cv2.warpAffine(img, M, IMG_SIZE, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
		augmented.append(rot)
	return augmented


def save_image(img: np.ndarray, out_path: Path) -> None:
	# convert back to 0-255 grayscale uint8
	arr = np.clip(img * 255.0, 0, 255).astype(np.uint8)
	cv2.imwrite(str(out_path), arr)


def stratified_split(paths: List[Tuple[str, Path]]) -> dict:
	by_class = {cls: [] for cls in CLASSES}
	for cls, p in paths:
		by_class[cls].append(p)

	splits = {"train": [], "val": [], "test": []}
	for cls, files in by_class.items():
		random.shuffle(files)
		n = len(files)
		n_train = int(n * SPLITS["train"])
		n_val = int(n * SPLITS["val"])
		train_files = files[:n_train]
		val_files = files[n_train:n_train + n_val]
		test_files = files[n_train + n_val:]
		splits["train"].extend([(cls, p) for p in train_files])
		splits["val"].extend([(cls, p) for p in val_files])
		splits["test"].extend([(cls, p) for p in test_files])
	return splits


def main() -> None:
	# clean output dir
	if OUTPUT_DIR.exists():
		shutil.rmtree(OUTPUT_DIR)
	ensure_dirs()

	pairs = list_images_by_class()
	if not pairs:
		print("No raw images found. Place class folders under ml/data/raw/<class>/*.jpg|png")
		return

	splits = stratified_split(pairs)

	for split_name, items in splits.items():
		for cls, path in items:
			img = preprocess_image(path)
			# train: save original + small augmentations
			if split_name == "train":
				base_name = path.stem
				out_base = OUTPUT_DIR / split_name / cls / f"{base_name}.png"
				save_image(img, out_base)
				for i, aug in enumerate(augment_image(img)):
					out_aug = OUTPUT_DIR / split_name / cls / f"{base_name}_aug{i+1}.png"
					save_image(aug, out_aug)
			else:
				out_path = OUTPUT_DIR / split_name / cls / f"{path.stem}.png"
				save_image(img, out_path)

	print("Preprocessing complete.")


if __name__ == "__main__":
	main()
