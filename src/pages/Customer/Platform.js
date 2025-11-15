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

/**
 * 과거 주문 관련 비즈니스 로직을 처리하는 유틸리티 클래스
 */
class PastOrderLogic {

  /**
   * _menuDataCatalog에서 이름-ID 룩업 테이블을 생성합니다.
   * (React에 종속되지 않는 순수 JavaScript 로직)
   * * @param {object} _menuDataCatalog - 메뉴, 서비스, 옵션이 포함된 원본 데이터
   * @returns {Map<string, string>} - (이름 -> ID) 맵
   */
  static buildNameToIdMap(_menuDataCatalog) {
    const map = new Map();

    if (!_menuDataCatalog) {
      console.warn("buildNameToIdMap: _menuDataCatalog가 제공되지 않았습니다.");
      return map;
    }

    // 1. Top-Level (메뉴, 서비스) 순회
    Object.entries(_menuDataCatalog).forEach(([id, set]) => {
      // 예: "프렌치 디너" -> "dnnr_french"
      if (set.name && id && !map.has(set.name)) {
        map.set(set.name, id);
      }
      
      // 2. Internal Items (옵션) 순회
      if (set.items && Array.isArray(set.items)) {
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
    
    return map;
  }
}

// ================================================================
// 1. CustomerOrderTask 클래스
// ================================================================
class CustomerOrderTask {
  #supabase;

  constructor(supabaseClient) {
    if (!supabaseClient) throw new Error("Supabase 클라이언트가 필요합니다.");
    this.#supabase = supabaseClient;
  }

  async fetchCurrentOrders() {
    const { data, error } = await this.#supabase
      .from("orders")
      .select("*")
      .in("order_status", ["confirmed", "shipping", "delivered"])
      .eq("got_order", false)
      .order("created_at", { ascending: false });

    if (error) console.error("실시간 주문 조회 실패:", error.message);
    return { data, error };
  }

  async confirmReceipt(orderId) {
    const { data, error } = await this.#supabase
      .from("orders")
      .update({
        got_order: true,
        order_status: "completed",
      })
      .eq("order_id", orderId)
      .select();

    if (error) console.error("수령 확인 실패:", error.message);
    return { data: data ? data[0] : null, error };
  }
}

export { QuickMenuOption, PastOrderLogic, CustomerOrderTask };
