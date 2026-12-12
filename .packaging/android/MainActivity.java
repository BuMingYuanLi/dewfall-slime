package com.bumingyuanli.dewfall.preview;

import android.app.Activity;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.content.res.AssetManager;
import android.net.Uri;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private WebView game;
    private final int[] safe = new int[4];
    private boolean documentReady;

    // 画布始终使用整个窗口。系统边距由网页转为 CSS 像素，只给操作区留白。
    private void sendCutout() {
        if (!documentReady || game == null) return;
        String js="(()=>{const px=["+safe[0]+","+safe[1]+","+safe[2]+","+safe[3]+"];"
            +"const root=document.documentElement.style;"
            +"['left','top','right','bottom'].forEach((s,i)=>root.setProperty('--native-'+s,"
            +"Math.ceil(px[i]/(window.devicePixelRatio||1))+'px'));})()";
        game.evaluateJavascript(js,null);
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(params);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);

        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff071820);
        if (Build.VERSION.SDK_INT >= 28) frame.setOnApplyWindowInsetsListener((v, insets) -> {
            DisplayCutout cut = insets.getDisplayCutout();
            // 横屏翻转也会改变开孔方向，即使窗口宽高没有变化。
            safe[0] = cut == null ? 0 : cut.getSafeInsetLeft();
            safe[1] = cut == null ? 0 : cut.getSafeInsetTop();
            safe[2] = cut == null ? 0 : cut.getSafeInsetRight();
            safe[3] = cut == null ? 0 : cut.getSafeInsetBottom();
            sendCutout();
            return insets;
        });
        // 只有自动化验收所用的 Android 模拟器开放 WebView 检查。
        WebView.setWebContentsDebuggingEnabled("ranchu".equals(Build.HARDWARE)
            && Build.MODEL.startsWith("sdk_gphone") && "1".equals(getIntent().getStringExtra("emulatorTest")));
        game = new WebView(this);
        game.setBackgroundColor(0xff071820);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        game.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) {
                documentReady = true;
                sendCutout();
                v.requestApplyInsets();
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r);
            }
        });
        frame.addView(game,new FrameLayout.LayoutParams(-1,-1));
        setContentView(frame);
        immerse();
        game.loadUrl(ORIGIN+"/index.html");
    }
    private void immerse() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immerse();
    }
    @Override protected void onPause() {
        if(game!=null){
            game.evaluateJavascript("if(!document.querySelector('dialog[open]') && !document.getElementById('playfield')?.hidden)document.querySelector('[data-action=pause]')?.click()",null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(game!=null) { game.onResume(); immerse(); }
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("(()=>{const d=document.querySelector('#overlay[open]');if(d){d.dispatchEvent(new Event('cancel',{cancelable:true}));return true}if(!document.getElementById('playfield').hidden){document.querySelector('[data-action=pause]')?.click();return true}return false})()",result->{
            if(!"true".equals(result))moveTaskToBack(true);
        });
    }
    @Override protected void onDestroy() {
        if(game!=null){
            ((ViewGroup)game.getParent()).removeView(game);
            game.destroy();
            game=null;
        }
        super.onDestroy();
    }
    private static String mime(String path) {
        switch(path.substring(path.lastIndexOf('.')+1)){
            case "html":return "text/html";
            case "css":return "text/css";
            case "js":return "text/javascript";
            case "json":return "application/json";
            case "svg":return "image/svg+xml";
            case "png":return "image/png";
            case "webp":return "image/webp";
            case "mp3":return "audio/mpeg";
            case "wav":return "audio/wav";
            default:return null;
        }
    }
    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
    }
    private WebResourceResponse serve(WebResourceRequest req) {
        Uri url=req.getUrl();
        String path=url.getPath();
        if(!"https".equals(url.getScheme()) || !HOST.equals(url.getAuthority()) ||
           path==null || !path.startsWith("/") || path.contains("..") || path.contains("\\"))return missing();
        path=path.substring(1);
        if(!path.equals("index.html") && !path.startsWith("src/") && !path.startsWith("assets/"))return missing();
        String type=mime(path);
        if(type==null)return missing();
        try{
            InputStream stream=getAssets().open(path,AssetManager.ACCESS_STREAMING);
            Map<String,String> headers=new HashMap<>();
            headers.put("X-Content-Type-Options","nosniff");
            headers.put("Cache-Control","no-cache");
            int total=stream.available();
            headers.put("Content-Length",Integer.toString(total));
            int status=200;
            if(type.startsWith("audio/")){
                headers.put("Accept-Ranges","bytes");
                String range=req.getRequestHeaders().get("Range");
                if(range!=null && range.matches("bytes=[0-9]{1,9}-[0-9]{0,9}")){
                    int dash=range.indexOf('-');
                    int start=Integer.parseInt(range.substring(6,dash));
                    int end=dash+1==range.length()?total-1:Math.min(total-1,Integer.parseInt(range.substring(dash+1)));
                    if(start<=end && stream.skip(start)==start){
                        headers.put("Content-Range","bytes "+start+"-"+end+"/"+total);
                        headers.put("Content-Length",Integer.toString(end-start+1));
                        stream=new LimitedStream(stream,end-start+1);
                        status=206;
                    }else{stream.close();return missing();}
                }
            }
            String encoding=(type.startsWith("text/")||type.equals("application/json")||type.equals("image/svg+xml"))?"UTF-8":null;
            return new WebResourceResponse(type,encoding,status,status==200?"OK":"Partial Content",headers,stream);
        }catch(IOException e){return missing();}
    }
    private static final class LimitedStream extends FilterInputStream{
        private int left;
        LimitedStream(InputStream source,int n){super(source);left=n;}
        @Override public int read()throws IOException{if(left<=0)return -1;int n=super.read();if(n>=0)left--;return n;}
        @Override public int read(byte[] b,int off,int len)throws IOException{
            if(left<=0)return -1;
            int n=super.read(b,off,Math.min(left,len));if(n>0)left-=n;return n;
        }
    }
}
