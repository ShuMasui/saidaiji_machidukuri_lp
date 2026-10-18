package backend

import (
	"net/http"

	latestarticleapp "github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/app/latest_article"
	"github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/authz"
	latestarticlerepo "github.com/shumasui/saidaijimachidukuri_lp_v2/backend/internal/repo/latest_article"
)

var rootHandler http.Handler

func init() {
	mux := http.NewServeMux()

	// latest_article feature wiring (domain -> repo -> app)
	latestArticleRepo := latestarticlerepo.NewFirestoreRepository()
	latestArticleApp := latestarticleapp.New(latestArticleRepo)

	// Endpoints registration
	mux.HandleFunc("GET /api/latest-article", latestArticleApp.GetLatestArticle)
	mux.HandleFunc("GET /{$}", latestArticleApp.GetLatestArticle)

	// Wrap entire mux with CORS middleware
	rootHandler = authz.CORS(mux)
}

// Handler is the Cloud Functions HTTP entrypoint for backend-functions that delegates all requests to the ServeMux.
func Handler(w http.ResponseWriter, r *http.Request) {
	rootHandler.ServeHTTP(w, r)
}
