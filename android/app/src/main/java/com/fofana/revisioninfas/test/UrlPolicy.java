package com.fofana.revisioninfas.test;

import java.net.URI;
import java.util.Locale;

/** Navigation principale seulement ; les requêtes HTTPS Auth restent dans WebView. */
final class UrlPolicy {
    static final String HOME = "https://fofana666.github.io/PredicteurUltraAndroid/";
    private UrlPolicy() {}

    static boolean trusted(String value) {
        try {
            URI uri = new URI(value);
            String path = uri.getPath();
            return "https".equalsIgnoreCase(uri.getScheme())
                && "fofana666.github.io".equalsIgnoreCase(uri.getHost())
                && (uri.getPort() == -1 || uri.getPort() == 443)
                && uri.getUserInfo() == null && path != null
                && path.startsWith("/PredicteurUltraAndroid/")
                && !path.contains("/../") && !path.contains("\\")
                && !path.contains("/./");
        } catch (Exception ignored) { return false; }
    }

    static boolean external(String value) {
        try {
            URI uri = new URI(value);
            String scheme = uri.getScheme();
            if (scheme == null) return false;
            scheme = scheme.toLowerCase(Locale.ROOT);
            if ("https".equals(scheme)) return uri.getHost() != null && uri.getUserInfo() == null;
            return ("mailto".equals(scheme) || "tel".equals(scheme))
                && uri.getRawSchemeSpecificPart() != null
                && !uri.getRawSchemeSpecificPart().isEmpty();
        } catch (Exception ignored) { return false; }
    }
}
