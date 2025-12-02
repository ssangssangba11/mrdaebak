// src/components/UI_Customer/MenuOption.jsx
import React from "react";
import { dnnrOptions, srvOptions } from "../../lib/constants/menuAndServe";

/**
 * 상세 옵션 모달
 * props:
 *  - open: boolean (열림/닫힘)
 *  - onClose: () => void
 */
export default function MenuOption({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "white",
          padding: "16px",
          width: "480px",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>상세 옵션 안내</h2>

        <h3 style={{ marginTop: "16px" }}>디너 세트 (dnnr_*)</h3>
        <ul>
          {dnnrOptions.map((d) => (
            <li key={d.id} style={{ marginBottom: "8px" }}>
              <strong>{d.name}</strong> — {d.description} ({d.price.toLocaleString()}원)
            </li>
          ))}
        </ul>

        <h3 style={{ marginTop: "16px" }}>서빙 스타일 (srv_*)</h3>
        <ul>
          {srvOptions.map((s) => (
            <li key={s.id} style={{ marginBottom: "8px" }}>
              <strong>{s.name}</strong> — {s.description} (
              {s.price === 0 ? "추가 금액 없음" : `+${s.price.toLocaleString()}원`}
              )
            </li>
          ))}
        </ul>

        <button style={{ marginTop: "16px" }} onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}
