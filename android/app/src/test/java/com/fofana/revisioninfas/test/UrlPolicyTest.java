package com.fofana.revisioninfas.test;

import org.junit.Test;
import static org.junit.Assert.*;

public final class UrlPolicyTest {
    @Test public void onlyExactHttpsOriginAndProjectScopeAreTrusted() {
        assertTrue(UrlPolicy.trusted(UrlPolicy.HOME));
        assertTrue(UrlPolicy.trusted(UrlPolicy.HOME + "verification.html?test=1"));
        assertFalse(UrlPolicy.trusted("http://fofana666.github.io/PredicteurUltraAndroid/"));
        assertFalse(UrlPolicy.trusted("https://fofana666.github.io.evil.test/PredicteurUltraAndroid/"));
        assertFalse(UrlPolicy.trusted("https://user@fofana666.github.io/PredicteurUltraAndroid/"));
        assertFalse(UrlPolicy.trusted("https://fofana666.github.io:444/PredicteurUltraAndroid/"));
        assertFalse(UrlPolicy.trusted("https://fofana666.github.io/another-project/"));
        assertFalse(UrlPolicy.trusted(UrlPolicy.HOME + "../another-project/"));
        assertFalse(UrlPolicy.trusted(UrlPolicy.HOME + "%2e%2e/another-project/"));
        assertFalse(UrlPolicy.trusted(null));
        assertFalse(UrlPolicy.trusted("file:///data/data/app/private"));
    }
    @Test public void externalLinksNeverAllowExecutableOrLocalSchemes() {
        assertTrue(UrlPolicy.external("https://wa.me/2250574252584"));
        assertTrue(UrlPolicy.external("mailto:example@gmail.com"));
        assertTrue(UrlPolicy.external("tel:+2250574252584"));
        for (String value : new String[]{"javascript:alert(1)","file:///sdcard/test","content://private/file","intent://app","data:text/html,test","http://insecure.test"}) {
            assertFalse(value,UrlPolicy.external(value));
        }
    }
}
