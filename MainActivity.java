public class MainActivity extends AppCompatActivity {
    WebView webView;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);
        
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        
        // External browser block karo
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Sirf apni site allowed
                if (request.getUrl().toString().contains("alphaedu.onrender.com")) {
                    return false;
                }
                return true;
            }
        });
        
        webView.loadUrl("https://alphaedu.onrender.com");
    }
}
