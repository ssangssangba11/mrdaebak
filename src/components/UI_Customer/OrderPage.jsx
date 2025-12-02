// src/components/UI_Customer/OrderPage.jsx
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  dnnrOptions,
  srvOptions,
  defaultServeId,
} from "../../lib/constants/menuAndServe";
import MenuOption from "./MenuOption";

/**
 * 주문 페이지
 * - 디너 세트 선택
 * - 서빙 스타일 선택
 * - 장바구니 / 총 가격
 * - "상세 옵션 보기" / "go_buy_page()" 그대로 구현
 */
export default function OrderPage() {
  const navigate = useNavigate();

  // 선택된 서빙 스타일
  const [selectedServeId, setSelectedServeId] = useState(defaultServeId);

  // 장바구니: [{id, dnnr, srv, price}]
  const [cart, setCart] = useState([]);

  // 상세 옵션 모달
  const [optionOpen, setOptionOpen] = useState(false);

  // 총 금액
  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.price, 0),
    [cart]
  );

  // 디너 세트 선택 -> 장바구니에 추가
  const handleSelectDinner = (dnnrId) => {
    const dinner = dnnrOptions.find((d) => d.id === dnnrId);
    const serve = srvOptions.find((s) => s.id === selectedServeId);
    if (!dinner || !serve) return;

    const price = dinner.price + serve.price;

    setCart((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        dnnr: dinner,
        srv: serve,
        price,
      },
    ]);
  };

  // 장바구니 삭제
  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // 결제/배송 페이지로 이동 (go_buy_page)
  const handleGoBuyPage = () => {
    if (cart.length === 0) {
      alert("장바구니가 비어 있습니다.");
      return;
    }

    // ✅ BuyPage에서 기대하는 키 이름: orderedSet
    navigate("/buy", {
      state: {
        orderedSet: cart.map((item) => ({
          dinnerId: item.dnnr.id,
          dinnerName: item.dnnr.name,
          serveId: item.srv.id,
          serveName: item.srv.name,
          price: item.price,
        })),
      },
    });
  };

  return (
    <div style={{ padding: "16px" }}>
      <h1>OrderPage - 주문하기</h1>

      {/* 상단 메뉴 */}
      <div style={{ marginBottom: "12px" }}>
        <button onClick={() => navigate("/")}>과거 주문 보기</button>{" "}
        <button onClick={() => navigate("/auth")}>계정 / 로그아웃</button>{" "}
        <button onClick={() => setOptionOpen(true)}>상세 옵션 보기</button>
      </div>

      {/* 디너 세트 목록 */}
      <h2>디너 세트 (dnnr_*)</h2>
      {dnnrOptions.map((d) => (
        <div
          key={d.id}
          style={{
            border: "1px solid #ccc",
            marginBottom: "8px",
            padding: "8px",
          }}
        >
          <h3>{d.name}</h3>
          <p>{d.description}</p>
          <p>{d.price.toLocaleString()}원</p>
          <button onClick={() => handleSelectDinner(d.id)}>선택하기</button>
        </div>
      ))}

      {/* 서빙 스타일 선택 */}
      <h2 style={{ marginTop: "24px" }}>서빙 스타일 선택 (srv_*)</h2>
      {srvOptions.map((s) => (
        <label key={s.id} style={{ display: "block", marginBottom: "4px" }}>
          <input
            type="radio"
            name="srv"
            value={s.id}
            checked={selectedServeId === s.id}
            onChange={() => setSelectedServeId(s.id)}
          />{" "}
          {s.name}{" "}
          {s.price === 0
            ? "(+0원)"
            : `(+${s.price.toLocaleString()}원)`}{" "}
          — {s.description}
        </label>
      ))}

      {/* 장바구니 */}
      <h2 style={{ marginTop: "24px" }}>장바구니 (Ordered_set)</h2>
      {cart.length === 0 ? (
        <p>장바구니가 비어 있습니다.</p>
      ) : (
        <>
          <ul>
            {cart.map((item, idx) => (
              <li key={item.id} style={{ marginBottom: "4px" }}>
                [{idx + 1}] {item.dnnr.name} + {item.srv.name} ={" "}
                {item.price.toLocaleString()}원{" "}
                <button onClick={() => handleRemoveFromCart(item.id)}>
                  삭제
                </button>
              </li>
            ))}
          </ul>
          <p>
            <strong>총 금액: {totalPrice.toLocaleString()}원</strong>
          </p>
        </>
      )}

      <button onClick={handleGoBuyPage}>
        go_buy_page() - 결제/주소 입력으로 이동
      </button>

      {/* 상세 옵션 모달 */}
      <MenuOption open={optionOpen} onClose={() => setOptionOpen(false)} />
    </div>
  );
}
