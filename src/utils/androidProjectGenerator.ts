import JSZip from 'jszip';
import {AndroidAppConfig} from '../types';

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "\\'");
}

function escapeKotlinString(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$');
}

function sanitizePackageName(pkg: string): string {
  const cleaned = pkg
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .split('.')
    .filter(Boolean)
    .map((segment) => (/^[0-9]/.test(segment) ? `app${segment}` : segment));
  if (cleaned.length < 2) {
    return 'org.lazisnu.clapar.sip';
  }
  return cleaned.join('.');
}

function darkenHex(hex: string, factor = 0.78): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return '#044E3B';
  const r = Math.max(0, Math.round(parseInt(normalized.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(normalized.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(normalized.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function slugifyFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'sip-lazisnu-clapar'
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:/i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar ikon aplikasi.'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Gagal membuat file PNG ikon.'));
      },
      'image/png',
      1.0
    );
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export async function renderIconPngBlob(
  src: string,
  size: number,
  options?: {round?: boolean; paddingRatio?: number; bgHex?: string; roundedRadiusRatio?: number}
): Promise<Blob> {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung Canvas 2D.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const padding = Math.round(size * (options?.paddingRatio ?? 0));
  const innerSize = size - padding * 2;

  ctx.save();
  if (options?.round) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  } else if (options?.roundedRadiusRatio) {
    const r = size * options.roundedRadiusRatio;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.clip();
  }

  if (options?.bgHex) {
    ctx.fillStyle = options.bgHex;
    ctx.fillRect(0, 0, size, size);
  }

  drawCoverImage(ctx, img, padding, padding, innerSize, innerSize);
  ctx.restore();

  return canvasToBlob(canvas);
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function downloadSingleIconPng(
  config: AndroidAppConfig,
  variant: 'standard' | 'maskable'
) {
  const slug = slugifyFileName(config.shortName || config.appName);
  const blob =
    variant === 'maskable'
      ? await renderIconPngBlob(config.iconSrc, 512, {
          paddingRatio: 0.14,
          bgHex: config.iconBgColor,
        })
      : await renderIconPngBlob(config.iconSrc, 512, {
          roundedRadiusRatio: 0.18,
          bgHex: config.iconBgColor,
        });
  triggerBlobDownload(blob, `${slug}-icon-${variant}-512x512.png`);
}

function getHostname(urlStr: string): string {
  try {
    return new URL(urlStr).hostname;
  } catch {
    return 'daffa.lazisnuanakrantingclapar.dpdns.org';
  }
}

export async function generateAndDownloadAndroidZip(config: AndroidAppConfig): Promise<void> {
  const zip = new JSZip();
  const safePkg = sanitizePackageName(config.packageName);
  const pkgPath = safePkg.replace(/\./g, '/');
  const safeUrl = config.targetUrl.trim().startsWith('http')
    ? config.targetUrl.trim()
    : `https://${config.targetUrl.trim()}`;
  const host = getHostname(safeUrl);
  const darkThemeHex = darkenHex(config.themeColor, 0.78);
  const screenOrientationAttr =
    config.orientation === 'portrait' ? 'android:screenOrientation="portrait"' : '';
  const slug = slugifyFileName(config.shortName || config.appName);

  // Root Gradle files
  zip.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${escapeKotlinString(config.appName)}"
include(":app")
`
  );

  zip.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`
  );

  zip.file(
    'gradle.properties',
    `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`
  );

  zip.file(
    '.gitignore',
    `*.iml
.gradle
/local.properties
/.idea/
.DS_Store
/build
/app/build
/captures
.externalNativeBuild
.cxx
`
  );

  // App build.gradle.kts
  zip.file(
    'app/build.gradle.kts',
    `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${safePkg}"
    compileSdk = 34

    defaultConfig {
        applicationId = "${safePkg}"
        minSdk = 24
        targetSdk = 34
        versionCode = ${Math.max(1, Math.floor(config.versionCode || 1))}
        versionName = "${escapeKotlinString(config.versionName || '1.0.0')}"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ""
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.1.0")
}
`
  );

  zip.file(
    'app/proguard-rules.pro',
    `# Keep WebView JavaScript interfaces if added in future updates
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
`
  );

  // AndroidManifest.xml
  zip.file(
    'app/src/main/AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.SipApp"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            ${screenOrientationAttr}
            android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>
</manifest>
`
  );

  // Values XML
  zip.file(
    'app/src/main/res/values/strings.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escapeXml(config.appName)}</string>
    <string name="offline_title">Tidak Ada Koneksi Internet</string>
    <string name="offline_message">Pastikan ponsel terhubung ke Wi-Fi atau data seluler, lalu coba muat ulang.</string>
    <string name="retry_button">Coba Lagi</string>
</resources>
`
  );

  zip.file(
    'app/src/main/res/values/colors.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="brand_primary">${config.themeColor}</color>
    <color name="brand_primary_dark">${darkThemeHex}</color>
    <color name="ic_launcher_background">${config.iconBgColor}</color>
    <color name="white">#FFFFFF</color>
    <color name="surface_bg">#F6F8F6</color>
    <color name="text_primary">#111815</color>
    <color name="text_secondary">#4B5B54</color>
</resources>
`
  );

  zip.file(
    'app/src/main/res/values/themes.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SipApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <item name="colorPrimary">@color/brand_primary</item>
        <item name="colorPrimaryDark">@color/brand_primary_dark</item>
        <item name="colorAccent">@color/brand_primary</item>
        <item name="android:statusBarColor">@color/brand_primary_dark</item>
        <item name="android:navigationBarColor">@color/white</item>
        <item name="android:windowBackground">@color/brand_primary_dark</item>
    </style>
</resources>
`
  );

  // Adaptive launcher XML
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
  zip.file('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', adaptiveXml);
  zip.file('app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml', adaptiveXml);

  // Layout XML
  zip.file(
    'app/src/main/res/layout/activity_main.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/surface_bg">

    <androidx.swiperefreshlayout.widget.SwipeRefreshLayout
        android:id="@+id/swipeRefresh"
        android:layout_width="match_parent"
        android:layout_height="match_parent">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

    </androidx.swiperefreshlayout.widget.SwipeRefreshLayout>

    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:max="100"
        android:progressTint="@color/brand_primary"
        android:visibility="gone" />

    <LinearLayout
        android:id="@+id/offlineLayout"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="@color/surface_bg"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="32dp"
        android:visibility="gone">

        <ImageView
            android:layout_width="76dp"
            android:layout_height="76dp"
            android:contentDescription="@string/app_name"
            android:src="@drawable/splash_icon" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:gravity="center"
            android:text="@string/offline_title"
            android:textColor="@color/text_primary"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:gravity="center"
            android:text="@string/offline_message"
            android:textColor="@color/text_secondary"
            android:textSize="14sp" />

        <Button
            android:id="@+id/retryButton"
            android:layout_width="wrap_content"
            android:layout_height="48dp"
            android:layout_marginTop="24dp"
            android:backgroundTint="@color/brand_primary"
            android:paddingStart="28dp"
            android:paddingEnd="28dp"
            android:text="@string/retry_button"
            android:textAllCaps="false"
            android:textColor="@color/white" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/splashOverlay"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="@color/brand_primary_dark"
        android:gravity="center"
        android:orientation="vertical">

        <ImageView
            android:layout_width="112dp"
            android:layout_height="112dp"
            android:contentDescription="@string/app_name"
            android:src="@drawable/splash_icon" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:text="@string/app_name"
            android:textColor="@color/white"
            android:textSize="20sp"
            android:textStyle="bold" />
    </LinearLayout>

</FrameLayout>
`
  );

  // MainActivity.kt
  zip.file(
    `app/src/main/java/${pkgPath}/MainActivity.kt`,
    `package ${safePkg}

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.view.View
import android.webkit.CookieManager
import android.webkit.DownloadListener
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var offlineLayout: LinearLayout
    private lateinit var splashOverlay: LinearLayout

    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var hasLoadedOnce = false

    private val startUrl = "${escapeKotlinString(safeUrl)}"
    private val allowedHost = "${escapeKotlinString(host)}"
    private val enablePullToRefresh = ${config.pullToRefresh}
    private val enableFileTransfer = ${config.fileUploadDownload}
    private val keepCookies = ${config.keepSessionCookies}
    private val openExternalOutside = ${config.externalLinksInBrowser}

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = filePathCallback ?: return@registerForActivityResult
            val data = result.data
            val uris = WebChromeClient.FileChooserParams.parseResult(result.resultCode, data)
            callback.onReceiveValue(uris)
            filePathCallback = null
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        swipeRefresh = findViewById(R.id.swipeRefresh)
        progressBar = findViewById(R.id.progressBar)
        offlineLayout = findViewById(R.id.offlineLayout)
        splashOverlay = findViewById(R.id.splashOverlay)

        val retryButton: Button = findViewById(R.id.retryButton)
        retryButton.setOnClickListener {
            offlineLayout.visibility = View.GONE
            webView.visibility = View.VISIBLE
            webView.loadUrl(webView.url ?: startUrl)
        }

        swipeRefresh.isEnabled = enablePullToRefresh
        swipeRefresh.setColorSchemeResources(R.color.brand_primary)
        swipeRefresh.setOnRefreshListener {
            webView.reload()
        }

        if (keepCookies) {
            val cookieManager = CookieManager.getInstance()
            cookieManager.setAcceptCookie(true)
            cookieManager.setAcceptThirdPartyCookies(webView, true)
        }

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.setSupportZoom(true)
        settings.builtInZoomControls = true
        settings.displayZoomControls = false
        settings.allowFileAccess = enableFileTransfer
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: return false
                if (scheme == "http" || scheme == "https") {
                    if (openExternalOutside && uri.host != null && !uri.host!!.equals(allowedHost, ignoreCase = true)) {
                        return openExternalUri(uri)
                    }
                    return false
                }
                return openExternalUri(uri)
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                offlineLayout.visibility = View.GONE
                progressBar.visibility = View.VISIBLE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                swipeRefresh.isRefreshing = false
                progressBar.visibility = View.GONE
                if (keepCookies) {
                    CookieManager.getInstance().flush()
                }
                if (!hasLoadedOnce) {
                    hasLoadedOnce = true
                    splashOverlay.animate()
                        .alpha(0f)
                        .setDuration(260)
                        .withEndAction { splashOverlay.visibility = View.GONE }
                        .start()
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    swipeRefresh.isRefreshing = false
                    progressBar.visibility = View.GONE
                    splashOverlay.visibility = View.GONE
                    webView.visibility = View.GONE
                    offlineLayout.visibility = View.VISIBLE
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progressBar.progress = newProgress
                progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                if (!enableFileTransfer) return false
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback
                return try {
                    val intent = fileChooserParams?.createIntent() ?: return false
                    fileChooserLauncher.launch(intent)
                    true
                } catch (e: ActivityNotFoundException) {
                    this@MainActivity.filePathCallback = null
                    Toast.makeText(this@MainActivity, "Aplikasi pemilih file tidak ditemukan", Toast.LENGTH_SHORT).show()
                    false
                }
            }
        }

        if (enableFileTransfer) {
            webView.setDownloadListener(DownloadListener { url, userAgent, contentDisposition, mimetype, _ ->
                try {
                    val request = DownloadManager.Request(Uri.parse(url))
                    val fileName = URLUtil.guessFileName(url, contentDisposition, mimetype)
                    request.setMimeType(mimetype)
                    request.addRequestHeader("User-Agent", userAgent)
                    val cookies = CookieManager.getInstance().getCookie(url)
                    if (!cookies.isNullOrEmpty()) {
                        request.addRequestHeader("cookie", cookies)
                    }
                    request.setTitle(fileName)
                    request.setDescription("Mengunduh berkas dari ${escapeKotlinString(config.shortName || config.appName)}")
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                    val dm = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
                    dm.enqueue(request)
                    Toast.makeText(this, "Mengunduh $fileName...", Toast.LENGTH_SHORT).show()
                } catch (e: Exception) {
                    openExternalUri(Uri.parse(url))
                }
            })
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    finish()
                }
            }
        })

        webView.loadUrl(startUrl)
    }

    private fun openExternalUri(uri: Uri): Boolean {
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (e: Exception) {
            Toast.makeText(this, "Tidak dapat membuka tautan eksternal", Toast.LENGTH_SHORT).show()
            true
        }
    }

    override fun onPause() {
        super.onPause()
        if (keepCookies) {
            CookieManager.getInstance().flush()
        }
    }
}
`
  );

  // GitHub Actions workflow to compile a real signed debug APK automatically!
  zip.file(
    '.github/workflows/build-apk.yml',
    `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Setup Gradle 8.7
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${slug}-android-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
`
  );

  // Indonesian Guide
  zip.file(
    'PANDUAN_BUILD_APK.md',
    `# Panduan Membuat File .APK — ${config.appName}

Paket ini sudah berisi proyek Android Kotlin lengkap untuk tautan:
**${safeUrl}**

ID Paket: \`${safePkg}\`  
Versi: \`${config.versionName}\` (code ${config.versionCode})

---

## Cara 1: Otomatis via GitHub Actions (Paling Mudah, Tanpa Install Software)

File \`.github/workflows/build-apk.yml\` sudah disertakan di dalam proyek ini.

1. Buat akun gratis di [github.com](https://github.com) lalu buat repository baru (misal: \`${slug}-android\`).
2. Ekstrak file ZIP ini, lalu upload seluruh isinya ke repository GitHub tersebut (pastikan folder \`.github/workflows/\` ikut ter-upload).
3. Buka tab **Actions** di repository GitHub Anda.
4. Pilih workflow **Build Android APK** → klik **Run workflow** (atau tunggu berjalan otomatis setelah push).
5. Setelah selesai (± 2–4 menit), klik hasil build → bagian **Artifacts** → unduh **\`${slug}-android-apk\`**.
6. Ekstrak file tersebut, maka Anda akan mendapatkan file **\`app-debug.apk\`** yang langsung bisa dipasang di HP Android!

---

## Cara 2: Menggunakan Android Studio (Lokal di Komputer)

1. Buka **Android Studio** → pilih **Open** → arahkan ke folder hasil ekstrak ZIP ini.
2. Tunggu proses Gradle Sync selesai.
3. Klik menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. File APK siap pakai tersedia di \`app/build/outputs/apk/debug/app-debug.apk\`.

---

## Ikon Siap Pakai

Selain terpasang otomatis di folder \`res/mipmap-*\` Android, ikon resolusi tinggi juga disertakan di folder \`assets/\`:
- \`assets/icon-512x512.png\` — Ikon utama Play Store / layanan konversi online
- \`assets/icon-maskable-512x512.png\` — Ikon adaptif dengan safe-zone padding untuk Android launcher modern
`
  );

  // Generate real PNG mipmap icons using HTML5 Canvas
  const densities: Array<{folder: string; size: number}> = [
    {folder: 'mipmap-mdpi', size: 48},
    {folder: 'mipmap-hdpi', size: 72},
    {folder: 'mipmap-xhdpi', size: 96},
    {folder: 'mipmap-xxhdpi', size: 144},
    {folder: 'mipmap-xxxhdpi', size: 192},
  ];

  for (const d of densities) {
    const sqBlob = await renderIconPngBlob(config.iconSrc, d.size, {
      roundedRadiusRatio: 0.18,
      bgHex: config.iconBgColor,
    });
    const roundBlob = await renderIconPngBlob(config.iconSrc, d.size, {
      round: true,
      bgHex: config.iconBgColor,
    });
    zip.file(`app/src/main/res/${d.folder}/ic_launcher.png`, sqBlob);
    zip.file(`app/src/main/res/${d.folder}/ic_launcher_round.png`, roundBlob);
  }

  // Adaptive icon foreground (432x432 with safe-zone padding so center 66% stays clean)
  const adaptiveFgBlob = await renderIconPngBlob(config.iconSrc, 432, {
    paddingRatio: 0.17,
    bgHex: config.iconBgColor,
  });
  zip.file('app/src/main/res/drawable-xxxhdpi/ic_launcher_foreground.png', adaptiveFgBlob);

  // Splash & Store 512px PNGs
  const splashBlob = await renderIconPngBlob(config.iconSrc, 512, {
    roundedRadiusRatio: 0.22,
    bgHex: config.iconBgColor,
  });
  const storeIconBlob = await renderIconPngBlob(config.iconSrc, 512, {
    bgHex: config.iconBgColor,
  });
  const maskableIconBlob = await renderIconPngBlob(config.iconSrc, 512, {
    paddingRatio: 0.14,
    bgHex: config.iconBgColor,
  });

  zip.file('app/src/main/res/drawable/splash_icon.png', splashBlob);
  zip.file('assets/icon-512x512.png', storeIconBlob);
  zip.file('assets/icon-maskable-512x512.png', maskableIconBlob);

  const zipBlob = await zip.generateAsync({type: 'blob'});
  triggerBlobDownload(zipBlob, `${slug}-android-project.zip`);
}
