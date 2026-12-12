package com.polaris.rokoriplus;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends Activity {

    private WebView web;
    private String mod = "";

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        mod = loadMod();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString().replace("; wv", ""));

        getWindow().setStatusBarColor(Color.parseColor("#191B1D"));
        getWindow().setNavigationBarColor(Color.parseColor("#191B1D"));
        web.setBackgroundColor(Color.parseColor("#191B1D"));

        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri url = req.getUrl();
                String scheme = url.getScheme();
                if (scheme != null && (scheme.equals("http") || scheme.equals("https"))) {
                    return false;
                }
                openOutside(url.toString(), scheme);
                return true;
            }

            @Override
            public void onPageCommitVisible(WebView v, String url) {
                v.evaluateJavascript(mod, null);
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript(mod, null);
            }
        });

        setContentView(web);

        if (saved != null) {
            web.restoreState(saved);
        } else {
            web.loadUrl("https://www.rokori.com/");
        }
    }

    private void openOutside(String link, String scheme) {
        try {
            Intent i;
            if ("intent".equals(scheme)) {
                i = Intent.parseUri(link, Intent.URI_INTENT_SCHEME);
            } else {
                i = new Intent(Intent.ACTION_VIEW, Uri.parse(link));
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "Install the Rokori app to play", Toast.LENGTH_SHORT).show();
        }
    }

    private String loadMod() {
        try {
            InputStream in = getAssets().open("mod.js");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
            in.close();
            return out.toString("UTF-8");
        } catch (Exception e) {
            return "";
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }
}
