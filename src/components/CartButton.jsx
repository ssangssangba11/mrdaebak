import { useState } from "react";

export default function CartButton({ cart, setShowPurchase }) {
    const [hovered, setHovered] = useState(false);
    const [showBuyButton, setShowBuyButton] = useState(false);

    return (
        <div style={{ position: "relative", display: "inline-block" }}
            onMouseEnter={() => setShowBuyButton(true)}
            onMouseLeave={() => setShowBuyButton(false)}>
            <div>{cart.length}</div>
            <span style={{ fontSize: "24px", cursor: "pointer" }}>🛒</span>
            {showBuyButton && cart.length > 0 && (
                <button
                    type="button"
                    onClick={() => setShowPurchase(true)}
                    style={{
                        position: "absolute",
                        top: -10,
                        left: -10,
                        padding: "20px 16px",
                        cursor: "pointer",
                        width: "100px"
                    }}
                >
                    구매
                </button>
            )}
        </div>

    );
}
