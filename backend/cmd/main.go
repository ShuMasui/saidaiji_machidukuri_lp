package main

import (
	"log"
	"net/http"
	"os"

	"github.com/shumasui/saidaijimachidukuri_lp_v2/backend"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	http.HandleFunc("/", backend.GetLatestArticle)
	log.Printf("Listening on port %s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
