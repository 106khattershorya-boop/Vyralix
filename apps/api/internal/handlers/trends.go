
package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type TrendHandler struct {
	client *http.Client
}

func NewTrendHandler(_ *pgxpool.Pool) *TrendHandler {
	return &TrendHandler{
		client: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

type youtubeTrendingResponse struct {
	Items []struct {
		ID string `json:"id"`

		Snippet struct {
			Title        string `json:"title"`
			Description  string `json:"description"`
			ChannelTitle string `json:"channelTitle"`
			PublishedAt  string `json:"publishedAt"`

			Thumbnails struct {
				Default struct {
					URL string `json:"url"`
				} `json:"default"`

				Medium struct {
					URL string `json:"url"`
				} `json:"medium"`

				High struct {
					URL string `json:"url"`
				} `json:"high"`
			} `json:"thumbnails"`
		} `json:"snippet"`

		Statistics struct {
			ViewCount    string `json:"viewCount"`
			LikeCount    string `json:"likeCount"`
			CommentCount string `json:"commentCount"`
		} `json:"statistics"`

		ContentDetails struct {
			Duration string `json:"duration"`
		} `json:"contentDetails"`
	} `json:"items"`
}

type youtubeTrendItem struct {
	VideoID      string `json:"video_id"`
	Title        string `json:"title"`
	Description  string `json:"description"`
	ChannelTitle string `json:"channel_title"`
	PublishedAt  string `json:"published_at"`
	Thumbnail    string `json:"thumbnail"`
	Duration     string `json:"duration"`
	ViewCount    string `json:"view_count"`
	LikeCount    string `json:"like_count"`
	CommentCount string `json:"comment_count"`
	URL          string `json:"url"`
}

func (h *TrendHandler) YouTube(w http.ResponseWriter, r *http.Request) {
	apiKey := os.Getenv("YOUTUBE_API_KEY")

	if apiKey == "" {
		writeError(
			w,
			http.StatusServiceUnavailable,
			"YouTube trends are not configured. Add YOUTUBE_API_KEY to the environment.",
		)
		return
	}

	maxResults := 20

	if value := r.URL.Query().Get("maxResults"); value != "" {
		parsed, err := strconv.Atoi(value)

		if err != nil || parsed < 1 {
			writeError(w, http.StatusBadRequest, "Invalid maxResults value")
			return
		}

		if parsed > 50 {
			parsed = 50
		}

		maxResults = parsed
	}

	query := url.Values{}
	query.Set("part", "snippet,statistics,contentDetails")
	query.Set("chart", "mostPopular")
	query.Set("regionCode", "IN")
	query.Set("maxResults", strconv.Itoa(maxResults))
	query.Set("key", apiKey)

	// Optional YouTube video category filter.
	if categoryID := r.URL.Query().Get("categoryId"); categoryID != "" {
		query.Set("videoCategoryId", categoryID)
	}

	apiURL := "https://www.googleapis.com/youtube/v3/videos?" + query.Encode()

	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodGet,
		apiURL,
		nil,
	)

	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not create YouTube request")
		return
	}

	response, err := h.client.Do(req)
	if err != nil {
		writeError(w, http.StatusBadGateway, "Could not retrieve YouTube trends")
		return
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		writeError(w, http.StatusBadGateway, "YouTube trends service returned an error")
		return
	}

	var data youtubeTrendingResponse

	if err := json.NewDecoder(response.Body).Decode(&data); err != nil {
		writeError(w, http.StatusBadGateway, "Could not decode YouTube trends")
		return
	}

	trends := make([]youtubeTrendItem, 0, len(data.Items))

	for _, item := range data.Items {
		thumbnail := item.Snippet.Thumbnails.High.URL

		if thumbnail == "" {
			thumbnail = item.Snippet.Thumbnails.Medium.URL
		}

		if thumbnail == "" {
			thumbnail = item.Snippet.Thumbnails.Default.URL
		}

		trends = append(trends, youtubeTrendItem{
			VideoID:      item.ID,
			Title:        item.Snippet.Title,
			Description:  item.Snippet.Description,
			ChannelTitle: item.Snippet.ChannelTitle,
			PublishedAt:  item.Snippet.PublishedAt,
			Thumbnail:    thumbnail,
			Duration:     item.ContentDetails.Duration,
			ViewCount:    item.Statistics.ViewCount,
			LikeCount:    item.Statistics.LikeCount,
			CommentCount: item.Statistics.CommentCount,
			URL:          "https://www.youtube.com/watch?v=" + item.ID,
		})
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"platform":   "youtube",
		"region":     "IN",
		"count":      len(trends),
		"fetched_at": time.Now().UTC(),
		"trends":     trends,
	})
}

// Instagram integration will be added after Meta API access is configured.
func (h *TrendHandler) Instagram(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusNotImplemented, map[string]any{
		"platform": "instagram",
		"region":   "IN",
		"message":  "Instagram trend integration is not configured yet.",
	})
}
