// 개별 메뉴 버튼 (MenuOption)
export default function MenuOption({ menu, onSelect }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: 12,
        marginBottom: 8,
        maxWidth: 420,
      }}
    >
      <h3>{menu.name}</h3>
      <p>{menu.description}</p>
      <p>{menu.price.toLocaleString()}원</p>
      <button onClick={() => onSelect(menu)}>선택하기</button>
    </div>
  );
}
