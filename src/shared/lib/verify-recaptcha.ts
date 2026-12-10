type SiteVerifyResponse = {
    success: boolean;
    score?: number;
    action?: string;
    challenge_ts?: string;
    hostname?: string;
    "error-codes"?: string[];
};

/**
 * Verifica un token de reCAPTCHA v3 contra Google.
 * Devuelve true solo si el token es válido y el score supera el umbral.
 */
export async function verifyRecaptcha(
    token: string | undefined,
    expectedAction: string,
): Promise<boolean> {
    const secret = process.env.RECAPTCHA_SECRET_KEY;

    if (!secret) {
        console.error("[recaptcha] falta RECAPTCHA_SECRET_KEY");
        return false;
    }

    if (!token) return false;

    try {
        const res = await fetch(
            "https://www.google.com/recaptcha/api/siteverify",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    secret,
                    response: token,
                }),
            },
        );

        const data = (await res.json()) as SiteVerifyResponse;

        if (!data.success) {
            console.warn("[recaptcha] token rechazado", data["error-codes"]);
            return false;
        }

        // v3 devuelve la accion que se declaro en el cliente.
        if (data.action !== expectedAction) {
            console.warn(
                `[recaptcha] accion inesperada: ${data.action} (esperaba ${expectedAction})`,
            );
            return false;
        }

        // 0.0 = bot casi seguro, 1.0 = humano casi seguro.
        const score = data.score ?? 0;
        if (score < 0.5) {
            console.warn(`[recaptcha] score bajo: ${score}`);
            return false;
        }

        return true;
    } catch (err) {
        console.error("[recaptcha] fallo la verificacion", err);
        return false;
    }
}