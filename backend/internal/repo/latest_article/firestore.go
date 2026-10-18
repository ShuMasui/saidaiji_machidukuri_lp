package latest_article

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"

	domain "github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/domain/latest_article"
)

type firestoreDocument struct {
	Fields map[string]struct {
		StringValue string `json:"stringValue"`
	} `json:"fields"`
}

// FirestoreRepository implements domain.Repository using the Cloud Firestore REST API.
type FirestoreRepository struct {
	projectID  string
	httpClient *http.Client
}

// NewFirestoreRepository creates a new FirestoreRepository instance.
func NewFirestoreRepository() *FirestoreRepository {
	projectID := os.Getenv("GCP_PROJECT")
	if projectID == "" {
		projectID = os.Getenv("GOOGLE_CLOUD_PROJECT")
	}
	if projectID == "" {
		projectID = "saidaijimachidukuri-lp-v2"
	}
	return &FirestoreRepository{
		projectID:  projectID,
		httpClient: http.DefaultClient,
	}
}

// Get retrieves the latest article configuration from Firestore (settings/latestArticle).
func (r *FirestoreRepository) Get(ctx context.Context) (*domain.LatestArticle, error) {
	docURL := fmt.Sprintf(
		"https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents/settings/latestArticle",
		r.projectID,
	)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, docURL, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create firestore request: %w", err)
	}

	resp, err := r.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to execute firestore request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotFound {
		return &domain.LatestArticle{URL: ""}, nil
	}
	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("unexpected firestore status %d: %s", resp.StatusCode, string(body))
	}

	var fsDoc firestoreDocument
	if err := json.NewDecoder(resp.Body).Decode(&fsDoc); err != nil {
		return nil, fmt.Errorf("failed to decode firestore document: %w", err)
	}

	return &domain.LatestArticle{
		URL:   fsDoc.Fields["url"].StringValue,
		Title: fsDoc.Fields["title"].StringValue,
	}, nil
}
