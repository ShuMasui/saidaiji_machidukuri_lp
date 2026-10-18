package backend

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
)

type LatestArticleResponse struct {
	URL   string `json:"url"`
	Title string `json:"title,omitempty"`
}

type firestoreDocument struct {
	Fields map[string]struct {
		StringValue string `json:"stringValue"`
	} `json:"fields"`
}

// GetLatestArticle is the HTTP Cloud Function entrypoint (Go).
// It reads the latestArticle URL from Firestore (settings/latestArticle) and returns it via REST API.
func GetLatestArticle(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodGet {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}

	projectID := os.Getenv("GCP_PROJECT")
	if projectID == "" {
		projectID = os.Getenv("GOOGLE_CLOUD_PROJECT")
	}
	if projectID == "" {
		projectID = "saidaijimachidukuri-lp-v2"
	}

	docURL := fmt.Sprintf(
		"https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents/settings/latestArticle",
		projectID,
	)

	req, err := http.NewRequestWithContext(r.Context(), http.MethodGet, docURL, nil)
	if err != nil {
		log.Printf("failed to create request: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Printf("failed to fetch firestore document: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotFound {
		writeJSON(w, LatestArticleResponse{URL: ""})
		return
	}
	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		log.Printf("unexpected firestore status %d: %s", resp.StatusCode, string(body))
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	var fsDoc firestoreDocument
	if err := json.NewDecoder(resp.Body).Decode(&fsDoc); err != nil {
		log.Printf("failed to decode firestore document: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	writeJSON(w, LatestArticleResponse{
		URL:   fsDoc.Fields["url"].StringValue,
		Title: fsDoc.Fields["title"].StringValue,
	})
}

func writeJSON(w http.ResponseWriter, res LatestArticleResponse) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(res)
}
