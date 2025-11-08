import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient'; // ✅ Supabase 클라이언트 import (경로 확인)
// ✅ [추가] setoption.jsx와 동일한 메뉴/옵션 카탈로그를 가져옵니다. (재매칭에 필수)
import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';

// ================================================================
// 1. QuickMenuOption 클래스 (비즈니스 로직)
// ================================================================

/**
 * 과거 주문(빠른 주문) 관련 로직을 처리하는 클래스
 */
class QuickMenuOption {
  #supabase;
  setop = null; // ✅ 재매칭된 cartData 배열이 저장될 변수

  constructor(supabaseClient) {
    // ... (기존 코드와 동일) ...
    if (!supabaseClient) {
      throw new Error("Supabase 클라이언트가 필요합니다.");
    }
    this.#supabase = supabaseClient;
  }

  /**
   * ✅ [요청 함수: load_past_ordered]
   * 'completed' 상태인 과거 주문 이력을 DB에서 소환합니다.
   */
  async load_past_ordered() {
    // ... (기존 코드와 동일) ...
    const { data, error } = await this.#supabase
      .from('orders')
      .select('order_id, created_at, setop_data') 
      .eq('order_status', 'completed')
      .order('created_at', { ascending: false }); 

    if (error) {
      console.error("Supabase 과거 주문 로드 실패:", error.message);
      return { data: null, error };
    }
    return { data, error: null };
  }

  /**
   * ✅ [수정] 옵션 문자열(예: "커피: 1, 샐러드: 8")을 
   * 원본 옵션 ID 객체(예: {opt_c: 1, opt_s: 8})로 재매칭합니다.
   *
   * @param {string} optionsStr - "이름: 수량, ..." 형태의 문자열
   * @param {Map<string, string>} optionNameMap - (Key: 옵션 이름, Value: 옵션 ID) 맵
   * @returns {object} - { optionId1: qty1, ... } 형태의 객체
   */
  #parseOptionsString(optionsStr, optionNameMap) {
    const optionsObj = {};
    if (!optionsStr || optionsStr.trim() === "") {
      return optionsObj;
    }

    try {
      const pairs = optionsStr.split(',');
      for (const pair of pairs) {
        const parts = pair.split(':');
        if (parts.length === 2) {
          const name = parts[0].trim();
          const qty = parseInt(parts[1].trim(), 10);
          
          // 옵션 이름을 ID로 변환 (재매칭)
          const optionId = optionNameMap.get(name);
          
          if (optionId && !isNaN(qty) && qty > 0) {
            optionsObj[optionId] = qty;
          } else {
            console.warn(`[옵션 재매칭 실패] 이름: "${name}"의 ID를 찾을 수 없습니다.`);
          }
        }
      }
    } catch (e) {
      console.error(`[옵션 파싱 오류] 문자열: "${optionsStr}"`, e);
    }
    return optionsObj;
  }

  /**
   * ✅ [수정] 요청 함수: get_setoption (재매칭 로직)
   * DB의 setop_data( { menu: [...] } )를
   * setoption.jsx가 요구하는 cartData( [{ menuId, ... }] )로 재매칭합니다.
   *
   * @param {object} pastOrder - DB에서 조회된 개별 주문 객체
   * @param {Map<string, string>} menuNameMap - (Key: 메뉴/서비스 이름, Value: 메뉴/서비스 ID) 맵
   * @param {Map<string, string>} optionNameMap - (Key: 옵션 이름, Value: 옵션 ID) 맵
   * @returns {Array | null} - 재매칭된 cartData 배열
   */
  get_setoption(pastOrder, menuNameMap, optionNameMap) {
    // 1. setop_data 형식 검사
    if (!pastOrder || !pastOrder.setop_data || !Array.isArray(pastOrder.setop_data.menu)) {
       console.error("선택된 과거 주문 데이터(pastOrder.setop_data.menu)가 유효하지 않습니다.");
       this.setop = null;
       return null;
    }

    const originalMenuArray = pastOrder.setop_data.menu;
    const remappedCartData = [];

    try {
      // 2. setop_data.menu의 각 항목을 순회하며 재매칭
      for (const item of originalMenuArray) {
        const { menuName, serviceName, options } = item;

        // 3. 메뉴/서비스 이름을 ID로 변환 (재매칭)
        const menuId = menuNameMap.get(menuName);
        const servingStyleId = menuNameMap.get(serviceName);

        if (!menuId) {
          console.warn(`[메뉴 재매칭 실패] 이름: "${menuName}"의 ID를 찾을 수 없습니다.`);
          continue; // 이 항목은 재주문 불가
        }
        if (!servingStyleId) {
           console.warn(`[서비스 재매칭 실패] 이름: "${serviceName}"의 ID를 찾을 수 없습니다.`);
           continue; // 이 항목은 재주문 불가
        }

        // 4. 옵션 문자열을 옵션 객체로 변환 (재매칭)
        const optionsObj = this.#parseOptionsString(options, optionNameMap);

        // 5. setoption.jsx가 요구하는 cartData 형식으로 객체 생성
        remappedCartData.push({
          menuId: menuId,
          servingStyleId: servingStyleId,
          options: optionsObj
        });
      }
      
      this.setop = remappedCartData;
      return this.setop;

    } catch (e) {
      console.error("[재매칭] 심각한 오류 발생:", e);
      this.setop = null;
      return null;
    }
  }

  /**
   * ✅ [요청 함수: go_buy_page] (수정 없음)
   * /purchase (SetOption.jsx) 페이지로 이동하며,
   * 재매칭된 setop(cartData) 데이터를 state로 전달합니다.
   *
   * @param {object} setop - get_setoption에서 반환된 재매칭된 cartData
   * @param {function} navigate - React Router의 navigate 함수
   */
  go_buy_page(setop, navigate) {
    if (!setop) {
      console.error("재주문할 데이터(setop)가 없습니다.");
      // ... (기존 코드와 동일) ...
      alert("재주문할 주문 데이터가 유효하지 않습니다.");
      return;
    }
    
    // setoption.jsx가 cartData를 배열로 기대
    if (!Array.isArray(setop) || setop.length === 0) {
        // ... (기존 코드와 동일) ...
        console.error("재매칭된 데이터(setop)가 배열 형식이 아닙니다.", setop);
        alert("주문 데이터(setop)가 올바른 장바구니 형식이 아닙니다.");
        return;
    }

    // SetOption.jsx는 location.state.cartData를 기대합니다.
    console.log("Navigating to /purchase with remapped cartData:", setop);
    navigate('/purchase', { state: { cartData: setop } });
  }
}

// ================================================================
// 2. PastOrder 컴포넌트 (UI)
// ================================================================

/**
 * Home.jsx에 포함될 '과거 주문 내역' UI 컴포넌트
 */
export default function PastOrder() {
  const [pastOrders, setPastOrders] = useState([]);
  // ... (isLoading, error, navigate, quickMenu - 기존과 동일) ...
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const quickMenu = useMemo(() => new QuickMenuOption(supabase), []);

  // ✅ [수정] 재매칭을 위한 '이름 -> ID' 룩업 테이블 생성
  // menuNameMap과 optionNameMap을 'nameToIdMap'으로 통합합니다.
  // [가정] _menuDataCatalog에 메뉴, 서비스, 옵션이 모두 포함되어 있다고 가정합니다.
  const nameToIdMap = useMemo(() => {
    const map = new Map();

    // 1. _menuDataCatalog의 *Top-Level* (메뉴, 서비스) 순회
    Object.entries(_menuDataCatalog).forEach(([id, set]) => {
      // 예: "프렌치 디너" -> "dnnr_french"
      // 예: "Deluxe" -> "srv_deluxe"
      if (set.name && id && !map.has(set.name)) {
        map.set(set.name, id);
      }
      
      // 2. _menuDataCatalog의 *Internal Items* (옵션) 순회
      if (set.items && Array.isArray(set.items)) { // 데이터 구조 방어
        set.items.forEach((item) => {
          // 예: "커피 한 잔" -> "dnn_coffee_cup"
          if (item.name && item.id && !map.has(item.name)) {
            map.set(item.name, item.id);
          }
        });
      }
    });

    // [디버깅 확인용]
    // console.log("Generated nameToIdMap:", map);
    // if (!map.has("프렌치 디너")) {
    //   console.warn("nameToIdMap is missing '프렌치 디너'");
    // }
    // if (!map.has("Deluxe")) {
    //   console.warn("nameToIdMap is missing 'Deluxe'");
    // }
    // if (!map.has("커피 한 잔")) {
    //   console.warn("nameToIdMap is missing '커피 한 잔'");
    // }

    return map;
  }, []); // 컴포넌트 마운트 시 1회만 생성

  // 컴포넌트 마운트 시 과거 주문 로드
  useEffect(() => {
    // ... (기존 코드와 동일) ...
    async function loadData() {
      setIsLoading(true);
      const { data, error } = await quickMenu.load_past_ordered();
      if (error) {
        setError(error.message);
      } else {
        setPastOrders(data || []);
      }
      setIsLoading(false);
    }
    loadData();
  }, [quickMenu]); 

  /**
   * '다시 담기' 버튼 클릭 핸들러
   * @param {object} order - 클릭된 과거 주문 객체
   */
  const handleReorderClick = (order) => {
    // 1. ✅ [수정] 통합된 nameToIdMap을 두 인자(menuNameMap, optionNameMap)에 모두 전달
    const setop = quickMenu.get_setoption(
      order,
      nameToIdMap, // menuNameMap
      nameToIdMap  // optionNameMap
    );
    
    // 2. /purchase 페이지로 setop 데이터를 가지고 이동
    quickMenu.go_buy_page(setop, navigate);
  };

  // --- 렌더링 로직 ---
  
  // ... (isLoading, error 렌더링 - 기존과 동일) ...
  if (isLoading) {
    return <div style={styles.container}><p style={styles.loadingText}>과거 주문 내역 로딩 중...</p></div>;
  }
  if (error) {
    return <div style={styles.container}><p style={styles.errorText}>오류: {error}</p></div>;
  }
  
  return (
    <div style={styles.container}>
      <h3 style={styles.title}>최근 주문 내역 (다시 담기)</h3>
      
      {pastOrders.length === 0 ? (
        // ... (기존 코드와 동일) ...
        <p style={styles.emptyText}>최근 주문 내역이 없습니다.</p>
      ) : (
        // 주문 내역 리스트
        <div style={styles.listContainer}>
          {pastOrders.map(order => (
            <button 
              key={order.order_id} 
              style={styles.orderButton}
              onClick={() => handleReorderClick(order)}
              title="이 주문 그대로 다시 담기"
            >
              {/* 1. created_at 표시 */}
              <span style={styles.dateText}>
                {new Date(order.created_at).toLocaleString('ko-KR')}
              </span>
              
              {/* 2. ✅ [수정] setop_data.menu 미리보기 */}
              <div style={styles.menuPreview}>
                {/* [수정] DB에 저장된 객체( { menu: [...] } )의 menu 배열을 순회합니다.
                */}
                {Array.isArray(order.setop_data.menu) ? (
                   order.setop_data.menu.map((item, index) => (
                    <span key={index} style={styles.menuItemText}>
                      {/* 저장된 menuName을 바로 사용 */}
                      {item.menuName || '알 수 없는 메뉴'}
                      {index < order.setop_data.menu.length - 1 ? ', ' : ''}
                    </span>
                   ))
                ) : (
                  <span style={styles.menuItemText}>(주문 데이터 미리보기 실패)</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ================================================================
// 3. Styles (Home.jsx에 포함될 작은 UI 기준)
// ================================================================
// ... (styles 객체는 기존 코드와 동일) ...
const styles = {
  container: {
    width: '100%',
    // maxWidth: '400px', // (필요시) 홈 화면의 특정 섹션 크기
    margin: '10px 0',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    fontFamily: 'Arial, sans-serif'
  },
  title: {
    fontSize: '1.1em',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '15px',
    borderBottom: '1px solid #eee',
    paddingBottom: '10px'
  },
  listContainer: {
    maxHeight: '300px', // (필요시) 높이 제한 및 스크롤
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  orderButton: {
    display: 'block',
    width: '100%',
    padding: '12px',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '6px',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
  },
  // orderButton:hover (CSS :hover 사용 권장)
  dateText: {
    display: 'block',
    fontSize: '0.9em',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '5px'
  },
  menuPreview: {
    fontSize: '0.9em',
    color: '#777',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  menuItemText: {
    // (특별한 스타일 없음)
  },
  loadingText: {
    color: '#888',
    textAlign: 'center',
    padding: '10px 0'
  },
  errorText: {
    color: '#d9534f', // 붉은색
    textAlign: 'center',
    padding: '10px 0'
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    padding: '10px 0'
  }
};