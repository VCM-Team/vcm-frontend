"use client";

import { useEffect } from "react";

declare global {
    interface Window {
        grecaptcha?: {
            ready: (cb: () => void) => void;
            execute: (
                siteKey: string,
                opts: { action: string },
            ) => Promise<string>;
        };
    }
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

/**
 * Carga el script de reCAPTCHA v3 una sola vez y expone
 * una funcion para pedir un token justo antes de enviar.
 */
export function useRecaptcha() {
    useEffect(() => {
        if (!SITE_KEY) return;
        if (document.getElementById("recaptcha-script")) return;

        const script = document.createElement("script");
        script.id = "recaptcha-script";
        script.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`;
        script.async = true;
        document.head.appendChild(script);
    }, []);

    const getToken = async (action: string): Promise<string | undefined> => {
        if (!SITE_KEY || !window.grecaptcha) return undefined;

        return new Promise((resolve) => {
            window.grecaptcha!.ready(async () => {
                try {
                    const token = await window.grecaptcha!.execute(SITE_KEY, {
                        action,
                    });
                    resolve(token);
                } catch {
                    resolve(undefined);
                }
            });
        });
    };

    return { getToken };
}