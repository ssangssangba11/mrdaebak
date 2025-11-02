/**
 * 결제 요소를 점검하는 함수
 * @param {object} paymentData - 결제 관련 데이터 객체
 * @param {string} paymentData.name - 사용자 이름
 * @param {string} paymentData.address - 사용자 주소
 * @param {string} paymentData.creditCard - 신용카드 번호
 * @returns {boolean} - 모든 점검 통과 시 true, 아닐 시 false
 */
export const checkPaymentElements = (paymentData) => {
  console.log("결제 요소를 점검합니다...");

  // 1. 이름이 존재하는지 확인 (공백 제거 후)
  if (!paymentData || !paymentData.name || paymentData.name.trim() === "") {
    console.error("점검 실패: 이름이 입력되지 않았습니다.");
    return false;
  }
  console.log("✅ 이름(name) 확인 완료.");

  // 2. 주소가 실제로 존재하는지 확인 (지금은 함수 호출만 가정)
  // (실제 주소 검증 API/함수 호출)
  const isAddressValid = validateAddress(paymentData.address);
  if (!isAddressValid) {
    console.error("점검 실패: 주소 검증에 실패했습니다.");
    return false;
  }
  console.log("✅ 주소(address) 확인 완료.");

  // 3. 신용카드 정보 양식이 맞는지 확인 (간단한 16자리 숫자 형식)
  const cardRegex = /^[0-9]{16}$/; // 예시: 16자리 숫자만 허용
  if (!paymentData.creditCard || !cardRegex.test(paymentData.creditCard)) {
    console.error("점검 실패: 신용카드 형식이 올바르지 않습니다 (16자리 숫자).");
    return false;
  }
  console.log("✅ 신용카드(creditCard) 형식 확인 완료.");

  // 모든 점검 통과
  console.log("결제 요소 점검 완료: 모든 점검 통과");
  return true; // 모든 점검 통과
};

/**
 * (가상) 주소 유효성 검증 함수
 * @param {string} address
 * @returns {boolean}
 */
const validateAddress = (address) => {
  console.log(`(주소 검증 시도: ${address})`);
  // (실제로는 API 호출 등이 필요)
  // 지금은 주소가 비어있지만 않으면 통과시킵니다.
  if (!address || address.trim() === "") {
    return false;
  }
  return true;
};
