package ai

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type Client struct {
	baseURL    string
	httpClient *http.Client
}

func NewClient() *Client {
	baseURL := strings.TrimRight(
		os.Getenv("AI_SERVICE_URL"),
		"/",
	)

	if baseURL == "" {
		baseURL = "http://localhost:8001"
	}

	return &Client{
		baseURL: baseURL,
		httpClient: &http.Client{
			Timeout: 15 * time.Minute,
		},
	}
}

func (c *Client) Analyze(
	ctx context.Context,
	videoPath string,
	filename string,
) (json.RawMessage, error) {
	videoFile, err := os.Open(videoPath)
	if err != nil {
		return nil, fmt.Errorf("open video: %w", err)
	}
	defer videoFile.Close()

	reader, writer := io.Pipe()
	form := multipart.NewWriter(writer)

	request, err := http.NewRequestWithContext(
		ctx,
		http.MethodPost,
		c.baseURL+"/api/v1/analyze",
		reader,
	)
	if err != nil {
		return nil, fmt.Errorf("create AI request: %w", err)
	}

	request.Header.Set("Content-Type", form.FormDataContentType())

	go func() {
		part, err := form.CreateFormFile(
			"file",
			filepath.Base(filename),
		)
		if err != nil {
			_ = writer.CloseWithError(err)
			return
		}

		if _, err := io.Copy(part, videoFile); err != nil {
			_ = writer.CloseWithError(err)
			return
		}

		if err := form.Close(); err != nil {
			_ = writer.CloseWithError(err)
			return
		}

		_ = writer.Close()
	}()

	response, err := c.httpClient.Do(request)
	if err != nil {
		_ = reader.CloseWithError(err)
		return nil, fmt.Errorf("call Python AI service: %w", err)
	}
	defer response.Body.Close()

	body, err := io.ReadAll(
		io.LimitReader(response.Body, 20<<20),
	)
	if err != nil {
		return nil, fmt.Errorf("read AI response: %w", err)
	}

	if response.StatusCode != http.StatusOK {
		return nil, fmt.Errorf(
			"AI service returned HTTP %d: %s",
			response.StatusCode,
			string(body),
		)
	}

	var result struct {
		Status   string          `json:"status"`
		Analysis json.RawMessage `json:"analysis"`
	}

	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("decode AI response: %w", err)
	}

	if result.Status != "completed" {
		return nil, fmt.Errorf("AI analysis did not complete")
	}

	if len(result.Analysis) == 0 ||
		!json.Valid(result.Analysis) {
		return nil, fmt.Errorf("invalid analysis JSON")
	}

	return result.Analysis, nil
}
