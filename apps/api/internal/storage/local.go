package storage

import (
	"fmt"
	"io"
	"os"
	"path/filepath"

	"github.com/google/uuid"
)

type LocalStorage struct {
	baseDir string
}

func NewLocalStorage(baseDir string) *LocalStorage {
	return &LocalStorage{
		baseDir: baseDir,
	}
}

func (s *LocalStorage) Save(
	src io.Reader,
	extension string,
) (string, int64, error) {
	if err := os.MkdirAll(s.baseDir, 0755); err != nil {
		return "", 0, fmt.Errorf("create storage directory: %w", err)
	}

	filename := uuid.NewString() + extension
	fullPath := filepath.Join(s.baseDir, filename)

	file, err := os.OpenFile(
		fullPath,
		os.O_WRONLY|os.O_CREATE|os.O_EXCL,
		0644,
	)
	if err != nil {
		return "", 0, fmt.Errorf("create video file: %w", err)
	}

	size, copyErr := io.Copy(file, src)
	closeErr := file.Close()

	if copyErr != nil {
		_ = os.Remove(fullPath)
		return "", 0, fmt.Errorf("save video: %w", copyErr)
	}

	if closeErr != nil {
		_ = os.Remove(fullPath)
		return "", 0, fmt.Errorf("close video file: %w", closeErr)
	}

	return fullPath, size, nil
}

func (s *LocalStorage) Delete(path string) error {
	return os.Remove(path)
}
