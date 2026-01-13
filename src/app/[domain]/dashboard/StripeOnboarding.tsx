"use client";

import { createStripeAccountLink, getStripeAccountStatus } from "@business-logic/domainActions";
import { useEffect, useState } from "react";

export default function StripeOnboarding() {
    const [accountStatus, setAccountStatus] = useState({ charges_enabled: false, details_submitted: false });

    useEffect(() => {
        getStripeAccountStatus().then(status => {
            setAccountStatus(status);
        });
    }, []);

    const handleOnboarding = async () => {
        const { url } = await createStripeAccountLink();
        window.location.href = url;
    };

    return (
        <div>
            {accountStatus.details_submitted ? (
                <p>Your Stripe account is connected.</p>
            ) : (
                <button onClick={handleOnboarding}>Connect with Stripe</button>
            )}
        </div>
    );
}
