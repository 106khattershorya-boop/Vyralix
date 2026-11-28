package storage

import (
	"fmt"
	"io"
	"os"
	"path/filepath"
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
	if err := os.MkdirAll(s.baseDir, 0700); err != nil {
		return "", 0, fmt.Errorf("create temporary directory: %w", err)
	}

	file, err := os.CreateTemp(
		s.baseDir,
		"vyralix-*"+extension,
	)
	if err != nil {
		return "", 0, fmt.Errorf("create temporary video: %w", err)
	}

	path := filepath.Clean(file.Name())

	size, copyErr := io.Copy(file, src)
	closeErr := file.Close()

	if copyErr != nil {
		_ = os.Remove(path)
		return "", 0, fmt.Errorf("write temporary video: %w", copyErr)
	}

	if closeErr != nil {
		_ = os.Remove(path)
		return "", 0, fmt.Errorf("close temporary video: %w", closeErr)
	}

	return path, size, nil
}

func (s *LocalStorage) Delete(path string) error {
	err := os.Remove(path)

	if os.IsNotExist(err) {
		return nil
	}

	if err != nil {
		return fmt.Errorf("delete temporary video: %w", err)
	}

	return nil
}
