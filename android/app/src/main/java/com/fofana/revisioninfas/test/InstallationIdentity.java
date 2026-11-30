package com.fofana.revisioninfas.test;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyInfo;
import android.security.keystore.KeyProperties;
import java.security.KeyFactory;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.spec.ECGenParameterSpec;
import java.util.Locale;

/** Clé propre à l'installation. N'identifie PAS un téléphone après réinitialisation. */
final class InstallationIdentity {
    private static final String ALIAS = "revision_infas_installation_v1";
    final String id;
    final String protection;

    @SuppressWarnings("deprecation")
    InstallationIdentity() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if (!store.containsAlias(ALIAS)) {
            KeyPairGenerator generator = KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore");
            generator.initialize(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_SIGN)
                .setAlgorithmParameterSpec(new ECGenParameterSpec("secp256r1"))
                .setDigests(KeyProperties.DIGEST_SHA256).build());
            generator.generateKeyPair();
        }
        if (store.getCertificate(ALIAS) == null) throw new IllegalStateException("Clé d’installation indisponible");
        byte[] digest = MessageDigest.getInstance("SHA-256").digest(store.getCertificate(ALIAS).getPublicKey().getEncoded());
        StringBuilder hex = new StringBuilder();
        for (byte value : digest) hex.append(String.format(Locale.ROOT, "%02x", value & 0xff));
        id = "dev-native-" + hex;
        String info;
        try {
            PrivateKey key = (PrivateKey) store.getKey(ALIAS, null);
            KeyInfo details = KeyFactory.getInstance(key.getAlgorithm(), "AndroidKeyStore").getKeySpec(key, KeyInfo.class);
            info = details.isInsideSecureHardware()
                ? "Protection matérielle déclarée par Android (non attestée au serveur)"
                : "Android Keystore ; protection matérielle non confirmée";
        } catch (Exception ignored) { info = "Android Keystore ; niveau matériel non vérifié"; }
        protection = info;
    }
}
