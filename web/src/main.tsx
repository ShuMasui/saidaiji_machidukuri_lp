import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import logoHorizontal from './assets/logo-horizontal.png';
import './index.css';

// Firebase JS SDK via official gstatic CDN (keeps local bundle tiny & zero external npm deps needed)
const FIREBASE_APP_CDN = 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
const FIREBASE_AUTH_CDN = 'https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js';
const FIREBASE_FIRESTORE_CDN = 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'saidaijimachidukuri-lp-v2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'saidaijimachidukuri-lp-v2',
};

const HP_ORIGIN = import.meta.env.VITE_HP_ORIGIN || 'https://saidaiji-machidukuri.com';

interface ArticleItem {
  slug: string;
  title: string;
  pubDate: string;
  url: string;
}

function App() {
  const [user, setUser] = useState<{ email: string | null; displayName: string | null } | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [inputTitle, setInputTitle] = useState('');
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [fbModules, setFbModules] = useState<any>(null);

  useEffect(() => {
    // 公開HPの /articles.json から記事一覧を取得（プルダウン選択の補助用）
    fetch(`${HP_ORIGIN}/articles.json`)
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        if (Array.isArray(list)) setArticles(list);
      })
      .catch(() => {});

    async function initFirebase() {
      if (!firebaseConfig.apiKey) {
        setAuthReady(true);
        return;
      }
      const [appMod, authMod, fsMod] = await Promise.all([
        import(/* @vite-ignore */ FIREBASE_APP_CDN),
        import(/* @vite-ignore */ FIREBASE_AUTH_CDN),
        import(/* @vite-ignore */ FIREBASE_FIRESTORE_CDN),
      ]);

      const app = appMod.initializeApp(firebaseConfig);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      setFbModules({ auth, authMod, db, fsMod });

      authMod.onAuthStateChanged(auth, async (u: any) => {
        setUser(u ? { email: u.email, displayName: u.displayName } : null);
        setAuthReady(true);
        if (u) {
          await fetchCurrentLatestArticle(db, fsMod);
        }
      });
    }

    initFirebase();
  }, []);

  async function fetchCurrentLatestArticle(db: any, fsMod: any) {
    try {
      const ref = fsMod.doc(db, 'settings', 'latestArticle');
      const snap = await fsMod.getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setCurrentUrl(data.url || '');
        setCurrentTitle(data.title || '');
        setInputUrl(data.url || '');
        setInputTitle(data.title || '');
      }
    } catch (e: any) {
      setStatusMsg(`取得エラー: ${e.message}`);
    }
  }

  async function handleLogin() {
    if (!fbModules) return;
    const provider = new fbModules.authMod.GoogleAuthProvider();
    await fbModules.authMod.signInWithPopup(fbModules.auth, provider);
  }

  async function handleLogout() {
    if (!fbModules) return;
    await fbModules.authMod.signOut(fbModules.auth);
  }

  async function updateLatestArticle(url: string, title: string) {
    if (!fbModules) return;
    setLoading(true);
    setStatusMsg('');
    try {
      const ref = fbModules.fsMod.doc(fbModules.db, 'settings', 'latestArticle');
      await fbModules.fsMod.setDoc(ref, {
        url: url.trim(),
        title: title.trim(),
        updatedAt: new Date().toISOString(),
      });
      setCurrentUrl(url.trim());
      setCurrentTitle(title.trim());
      setInputUrl(url.trim());
      setInputTitle(title.trim());
      setStatusMsg(url.trim() ? 'バナーを更新しました。' : 'バナーを取り下げました（非表示）。');
    } catch (e: any) {
      setStatusMsg(`更新エラー: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c5a059]/40 pb-4 mb-8">
        <div className="flex flex-col gap-2">
          <img
            src={logoHorizontal}
            alt="西大寺北地域まちづくり協議会"
            width={240}
            height={34}
            className="w-[240px] h-auto"
          />
          <h1 className="text-xl font-bold text-[#1c2a39]">最新記事バナー管理ツール</h1>
        </div>
        {user && (
          <div className="flex items-center gap-3 text-sm min-w-0">
            <span className="text-gray-600 break-all">{user.email}</span>
            <button
              onClick={handleLogout}
              className="shrink-0 px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 cursor-pointer"
            >
              ログアウト
            </button>
          </div>
        )}
      </header>

      {!firebaseConfig.apiKey ? (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded text-sm text-amber-900">
          <code>web/.env</code> に <code>VITE_FIREBASE_API_KEY</code> を設定してください（手順は{' '}
          <code>docs/02-monorepo-and-banner-setup.md</code> を参照）。
        </div>
      ) : !authReady ? (
        <p className="text-sm text-gray-500">認証状態を確認中...</p>
      ) : !user ? (
        <div className="bg-white border border-[#c5a059]/40 rounded-lg p-8 text-center shadow-sm">
          <p className="mb-6 text-gray-700">
            バナーの設定・取り下げを行うには、Googleアカウントでログインしてください。
          </p>
          <button
            onClick={handleLogin}
            className="bg-[#1c2a39] text-white font-medium px-6 py-2.5 rounded hover:opacity-90 cursor-pointer"
          >
            Googleでログイン
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="bg-white border border-[#c5a059]/40 rounded-lg p-6 shadow-sm">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
              現在のバナー状態
            </h2>
            {currentUrl ? (
              <div className="flex items-center justify-between gap-4 bg-green-50 border border-green-200 rounded p-4">
                <div>
                  <span className="inline-block text-xs font-bold text-green-800 bg-green-200 px-2 py-0.5 rounded mb-1">
                    公開中
                  </span>
                  {currentTitle && <p className="font-bold text-[#1c2a39]">{currentTitle}</p>}
                  <p className="text-sm text-gray-600 break-all">{currentUrl}</p>
                </div>
                <button
                  onClick={() => updateLatestArticle('', '')}
                  disabled={loading}
                  className="shrink-0 bg-red-600 text-white text-sm font-medium px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                >
                  バナーを取り下げる
                </button>
              </div>
            ) : (
              <div className="bg-gray-100 border border-gray-200 rounded p-4 text-sm text-gray-600">
                現在バナーは非表示（取り下げ状態）です。
              </div>
            )}
          </section>

          <section className="bg-white border border-[#c5a059]/40 rounded-lg p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#1c2a39]">バナーに表示する記事を設定</h2>

            {articles.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  公開中の記事から選ぶ（選択すると下の欄に自動入力されます）
                </label>
                <select
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                  value=""
                  onChange={(e) => {
                    const found = articles.find((a) => a.url === e.target.value);
                    if (found) {
                      setInputUrl(found.url);
                      setInputTitle(found.title);
                    }
                  }}
                >
                  <option value="">-- 記事を選択 --</option>
                  {articles.map((a) => (
                    <option key={a.slug} value={a.url}>
                      [{a.pubDate}] {a.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                記事URL（例: <code>/blog/2026-09-06-fureaimatsuri-promotion</code>）
              </label>
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="/blog/..."
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                バナー表示テキスト（任意・未入力時は記事タイトルを自動表示）
              </label>
              <input
                type="text"
                value={inputTitle}
                onChange={(e) => setInputTitle(e.target.value)}
                placeholder="【告知】ふれあい祭り開催決定！"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => updateLatestArticle(inputUrl, inputTitle)}
                disabled={loading || !inputUrl.trim()}
                className="bg-[#d13b2e] text-white text-sm font-bold px-5 py-2.5 rounded hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                このURLでバナーを公開・更新
              </button>
            </div>

            {statusMsg && (
              <p className="text-sm font-medium text-[#1c2a39] bg-[#f4edd9] px-3 py-2 rounded">
                {statusMsg}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
