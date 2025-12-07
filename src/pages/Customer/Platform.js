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
  async load_past_ordered(userId) {
    // ... (기존 코드와 동일) ...
    if (!userId) {
        console.error("유저 ID가 없습니다.");
        return { data: null, error: "User ID missing" };
    }
    
    const { data, error } = await this.#supabase
      .from('orders')
      .select('order_id, order_date, setop_data') 
      .eq('order_status', 'completed')
      .eq('id', userId)
      /*.eq('order_status', 'completed')*/
      /*현재 uuid체크 확인해서 해당 유저의 주문 내역만 가져오게 수정하면 됨*/
      .order('order_date', { ascending: false }); 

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
    
    // 1. 유효성 검사
    if (!optionsStr || typeof optionsStr !== 'string' || optionsStr.trim() === "") {
      return optionsObj;
    }

    // 2. 가장 바깥쪽 괄호 제거 (예: "(커피: 1)" -> "커피: 1")
    let cleanedStr = optionsStr.trim();
    if (cleanedStr.startsWith('(') && cleanedStr.endsWith(')')) {
      cleanedStr = cleanedStr.slice(1, -1);
    }

    try {
      /**
       * 정규식 설명:
       * 1. ([^(,:]+(?:\([^)]+\))?) -> 그룹 1 (이름)
       * - [^(,:]+ : 여는 괄호, 쉼표, 콜론이 아닌 문자가 1개 이상 (일반 이름)
       * - (?:\([^)]+\))? : 뒤에 '(내용)' 형태가 올 수도 있음 (접시(하트, 큐피트) 대응)
       * 2. \s*:\s* -> 구분자 (콜론 앞뒤 공백 허용)
       * 3. (\d+) -> 그룹 2 (수량, 숫자)
       * 4. g 플래그 -> 문자열 전체에서 반복 검색
       */
      const regex = /([^(,:]+(?:\([^)]+\))?)\s*:\s*(\d+)/g;
      
      let match;
      // 정규식으로 매칭되는 모든 항목을 순회 (split보다 안전)
      while ((match = regex.exec(cleanedStr)) !== null) {
        const name = match[1].trim();        // 예: "커피 한 잔" 또는 "접시(하트, 큐피트)"
        const qty = parseInt(match[2], 10);  // 예: 1
        
        // 3. 매핑 및 유효성 검사
        const optionId = optionNameMap.get(name);

        if (optionId && !isNaN(qty) && qty > 0) {
          optionsObj[optionId] = qty;
        } else {
          // optionId가 없는 경우 로그 (디버깅용)
          if (!optionId) {
             console.warn(`[옵션 매핑 실패] DB에 없는 메뉴명입니다: "${name}"`);
          }
        }
      }
    } catch (e) {
      console.error(`[옵션 파싱 오류] 문자열: "${optionsStr}"`, e);
    }

    return optionsObj;
  }
  // #parseOptionsString(optionsStr, optionNameMap) {
  //   const optionsObj = {};
  //   if (!optionsStr || optionsStr.trim() === "") {
  //     return optionsObj;
  //   }

  //   try {
  //     const pairs = optionsStr.split(',');
  //     for (const pair of pairs) {
  //       const parts = pair.split(':');
  //       if (parts.length === 2) {
  //         const name = parts[0].trim();
  //         const qty = parseInt(parts[1].trim(), 10);
          
  //         // 옵션 이름을 ID로 변환 (재매칭)
  //         const optionId = optionNameMap.get(name);
          
  //         if (optionId && !isNaN(qty) && qty > 0) {
  //           optionsObj[optionId] = qty;
  //         } else {
  //           console.warn(`[옵션 재매칭 실패] 이름: "${name}"의 ID를 찾을 수 없습니다.`);
  //         }
  //       }
  //     }
  //   } catch (e) {
  //     console.error(`[옵션 파싱 오류] 문자열: "${optionsStr}"`, e);
  //   }
  //   return optionsObj;
  // }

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
class PastOrder {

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
      .order("order_date", { ascending: false });

    if (error) console.error("실시간 주문 조회 실패:", error.message);
    return { data, error };
  }

  async confirmReceipt(orderId, userId) {
    const { data, error } = await this.#supabase
      .from("orders")
      .update({
        got_order: true,
        id: userId,
        order_status: "completed",
      })
      .eq("order_id", orderId)
      .select();

    if (error) console.error("수령 확인 실패:", error.message);
    return { data: data ? data[0] : null, error };
  }
}

// 파일명 예: SetOption.js

/**
 * SetOption(구매 페이지)의 순수 비즈니스 로직을 담당하는 클래스.
 * React의 훅(Hooks)이나 상태(State)에 의존하지 않습니다.
 */
class SetOption {
  /**
   * 1. 헬퍼: 메뉴 데이터(_menuDataCatalog)로부터
   * ID-이름/가격 룩업 테이블을 생성합니다.
   * @param {object} catalog - _menuDataCatalog 객체
   * @returns {object} { id: { name, price } } 형태의 룩업 객체
   */
  static buildItemPriceLookup(catalog) {
    const lookup = {};
    if (!catalog) return lookup;
    
    Object.values(catalog).forEach((set) => {
      set.items.forEach((item) => {
        if (!lookup[item.id]) {
          lookup[item.id] = { name: item.name, price: item.price };
        }
      });
    });
    return lookup;
  }

  /**
   * 2. 헬퍼: 옵션 객체를 "이름: 수량" 문자열로 변환합니다.
   * @param {object} options - { optionId: quantity }
   * @param {object} itemPriceLookup - buildItemPriceLookup으로 생성된 룩업 테이블
   * @returns {string} "옵션1: 1, 옵션2: 3" 형태의 문자열
   */
  static renderOptions(options = {}, itemPriceLookup) {
    return Object.entries(options)
      .filter(([_, value]) => value > 0)
      .map(([id, value]) => {
        const itemInfo = itemPriceLookup[id] || { name: id };
        return `${itemInfo.name}: ${value}`;
      })
      .join(', ');
  }

  /**
   * 3. 헬퍼: 신용카드 입력값을 포맷팅합니다.
   * (숫자 외 제거, 16자 제한, 4자리마다 하이픈 추가)
   * @param {string} value - 사용자가 입력한 값
   * @returns {string} 포맷팅된 신용카드 번호
   */
  static formatCreditCard(value) {
    // 1. 숫자 이외의 문자(하이픈 포함)를 모두 제거
    const digits = value.replace(/\D/g, '');
    
    // 2. 16자 이상 입력 방지
    const truncatedDigits = digits.slice(0, 16);

    // 3. 4자리마다 하이픈(-) 자동 추가
    let formatted = '';
    for (let i = 0; i < truncatedDigits.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += '-';
      }
      formatted += truncatedDigits[i];
    }
    return formatted;
  }

  /**
   * 4. 로직: 배송 정보 유효성을 검사합니다.
   * @param {object} deliveryInfo - { address, name, creditCard }
   * @returns {boolean} 유효하면 true, 아니면 false
   */
  static checkValidity(deliveryInfo) {
    // 1. 주소 확인
    if (!deliveryInfo.address || deliveryInfo.address.trim() === "") {
      alert("주소를 입력해주세요.");
      return false;
    }
    // 2. 이름 확인
    if (!deliveryInfo.name || deliveryInfo.name.trim() === "") {
      alert("받는 사람 이름을 입력해주세요.");
      return false;
    }

    // 3. 신용카드 확인 (하이픈(-) 제거 후 16자리 숫자)
    const cardDigits = deliveryInfo.creditCard ? deliveryInfo.creditCard.replace(/-/g, "") : "";
    if (cardDigits.length !== 16) {
        alert("신용카드 정보는 하이픈(-) 제외 16자리여야 합니다.");
        return false;
    }
    if (!/^\d+$/.test(cardDigits)) {
        alert("신용카드는 숫자만 입력해주세요.");
        return false;
    }
    
    console.log("유효성 검사 통과:", deliveryInfo);
    return true;
  }

  /**
   * 5. 로직: 구매(Purchase)를 위한 최종 'setop' 객체를 생성합니다.
   * @param {Array} cart - 장바구니 배열
   * @param {object} selectedSource - { address, name, creditCard } (값이 'default' or 'new')
   * @param {object} defaultInfo - 기본 배송 정보
   * @param {object} newInfo - 신규 입력 배송 정보
   * @param {object} itemPriceLookup - 룩업 테이블
   * @param {object} menuAndServeInstance - 메뉴/서비스 인스턴스 (get 메서드 필요)
   * @returns {object} { menu: [...], deliveryInfo: {...} } 형태의 setop 객체
   */
  /**
   * 5. 로직: 구매(Purchase)를 위한 최종 'setop' 객체를 생성합니다.
   * ✅ [수정] 서빙 스타일의 구성품도 options 문자열에 포함시킵니다.
   */
  // SetOption.js 내부

  /**
   * 5. 로직: 구매(Purchase)를 위한 최종 'setop' 객체를 생성합니다.
   * [수정됨] 서빙 스타일(svc)의 하위 아이템들도 options 문자열에 포함시킵니다.
  //  */
  static buildPurchaseSetop(
    cart, 
    selectedSource, 
    defaultInfo, 
    newInfo, 
    itemPriceLookup, 
    menuAndServeInstance
  ) {
    // 1. menu 변수 생성
    const menu = cart.map(item => {
      const menuData = menuAndServeInstance.get(item.menuId);
      const serviceData = menuAndServeInstance.get(item.servingStyleId);
      
      // (1) 사용자가 선택한 옵션(커피, 굽기 등)을 먼저 문자열로 변환
      let optionsStr = SetOption.renderOptions(item.options, itemPriceLookup);

      // -----------------------------------------------------------
      // ✅ [로직 1] 서빙 스타일(svc)의 구성품을 문자열에 강제 병합
      // -----------------------------------------------------------
      if (serviceData && Array.isArray(serviceData.items)) {
         const isFrenchDinner = (item.menuId === "dnnr_french");
         
         const serviceItemsList = [];
         
         serviceData.items.forEach(svcItem => {
            // 예외처리: 프렌치 디너의 와인잔 제외 로직
            const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(svcItem.id);
            if (isFrenchDinner && isWineGlass) return;

            // 기본 수량이 있는 아이템만 추가
            if (svcItem.defaultQuantity > 0) {
                // "이름: 수량" 형태로 생성 (DB 이름과 띄어쓰기 일치 필수)
                serviceItemsList.push(`${svcItem.name}: ${svcItem.defaultQuantity}`);
            }
         });

         // 기존 옵션 문자열 뒤에 이어 붙이기
         if (serviceItemsList.length > 0) {
             const serviceStr = serviceItemsList.join(', '); // 구분자 콤마(,)
             if (optionsStr) {
                 optionsStr += `, ${serviceStr}`;
             } else {
                 optionsStr = serviceStr;
             }
         }
      }

      // -----------------------------------------------------------
      // ✅ [로직 2] 백엔드 slice(1, -1) 방어용 괄호 씌우기 (핵심 수정)
      // -----------------------------------------------------------
      // 문자열이 존재한다면 양옆에 괄호를 씌워 보냅니다.
      // 예: "커피: 1, 쟁반: 1" -> "(커피: 1, 쟁반: 1)"
      // 이렇게 해야 백엔드가 괄호만 벗겨내고 알맹이를 온전히 가져갑니다.
      const finalOptionsStr = optionsStr ? `(${optionsStr})` : "";

      return {
        menuName: menuData ? menuData.name : "N/A",
        serviceName: serviceData ? serviceData.name : "N/A",
        options: finalOptionsStr, // 괄호가 포함된 최종 문자열 할당
      };
    });

    // 2. deliveryInfo 변수 생성
    const deliveryInfo = {
      address: selectedSource.address === 'default' 
        ? defaultInfo.address 
        : newInfo.address,
      name: selectedSource.name === 'default' 
        ? defaultInfo.name 
        : newInfo.name,
      creditCard: selectedSource.creditCard === 'default' 
        ? defaultInfo.creditCard 
        : newInfo.creditCard,
    };

    // 3. setop 변수 반환
    return {
      menu: menu,
      deliveryInfo: deliveryInfo
    };
  }
  // static buildPurchaseSetop(
  //   cart, 
  //   selectedSource, 
  //   defaultInfo, 
  //   newInfo, 
  //   itemPriceLookup, 
  //   menuAndServeInstance
  // ) {
  //   // 1. menu 변수 생성
  //   const menu = cart.map(item => {
  //     const menuData = menuAndServeInstance.get(item.menuId);
  //     const serviceData = menuAndServeInstance.get(item.servingStyleId);
      
  //     // (1) 사용자가 선택한 옵션(커피, 굽기 등)을 먼저 문자열로 변환
  //     let optionsStr = SetOption.renderOptions(item.options, itemPriceLookup);

  //     // -----------------------------------------------------------
  //     // ✅ [추가된 로직] 서빙 스타일(svc)의 구성품을 문자열에 강제 병합
  //     // -----------------------------------------------------------
  //     if (serviceData && Array.isArray(serviceData.items)) {
  //        const isFrenchDinner = (item.menuId === "dnnr_french");
         
  //        const serviceItemsList = [];
         
  //        serviceData.items.forEach(svcItem => {
  //           // 예외처리: 프렌치 디너의 와인잔 제외 로직 (OrderAct와 동일하게 적용)
  //           const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(svcItem.id);
  //           if (isFrenchDinner && isWineGlass) return;

  //           // 기본 수량이 있는 아이템만 추가
  //           if (svcItem.defaultQuantity > 0) {
  //               // 재고 차감 로직이 인식할 수 있도록 "이름: 수량" 형태로 생성
  //               // 주의: DB의 재고 이름과 띄어쓰기까지 정확히 일치해야 함
  //               serviceItemsList.push(`${svcItem.name}: ${svcItem.defaultQuantity}`);
  //           }
  //        });

  //        // 기존 옵션 문자열 뒤에 이어 붙이기
  //        if (serviceItemsList.length > 0) {
  //            const serviceStr = serviceItemsList.join(', '); // 구분자 콤마(,) 사용
  //            if (optionsStr) {
  //                optionsStr += `, ${serviceStr}`;
  //            } else {
  //                optionsStr = serviceStr;
  //            }
  //        }
  //     }
  //     // -----------------------------------------------------------

  //     return {
  //       menuName: menuData ? menuData.name : "N/A",
  //       serviceName: serviceData ? serviceData.name : "N/A",
  //       options: optionsStr, // 여기에 이제 svc 하위 아이템들도 포함됨
  //     };
  //   });

  //   // 2. deliveryInfo 변수 생성 (기존 코드 유지)
  //   const deliveryInfo = {
  //     address: selectedSource.address === 'default' 
  //       ? defaultInfo.address 
  //       : newInfo.address,
  //     name: selectedSource.name === 'default' 
  //       ? defaultInfo.name 
  //       : newInfo.name,
  //     creditCard: selectedSource.creditCard === 'default' 
  //       ? defaultInfo.creditCard 
  //       : newInfo.creditCard,
  //   };

  //   // 3. setop 변수 반환
  //   return {
  //     menu: menu,
  //     deliveryInfo: deliveryInfo
  //   };
  // }
  // static buildPurchaseSetop(
  //   cart, 
  //   selectedSource, 
  //   defaultInfo, 
  //   newInfo, 
  //   itemPriceLookup, 
  //   menuAndServeInstance
  // ) {
  //   // 1. menu 변수 생성
  //   const menu = cart.map(item => {
  //     const menuData = menuAndServeInstance.get(item.menuId);
  //     const serviceData = menuAndServeInstance.get(item.servingStyleId);
      
  //     //(1) 유저가 선택한 메뉴 옵션 문자열 생성
  //     let combinedOptionsStr = SetOption.renderOptions(item.options, itemPriceLookup);

  //     // ✅ (2) [추가된 로직] 서빙 스타일(svc)에 포함된 고정 아이템들을 문자열에 병합
  //     if (serviceData && Array.isArray(serviceData.items)) {
  //        // 프렌치 디너인 경우 와인잔 제외 로직 등 예외처리가 필요하다면 여기에 추가 (OrderAct 참조)
  //        const isFrenchDinner = (item.menuId === "dnnr_french");

  //        const serviceItemsStr = serviceData.items
  //           .map(svcItem => {
  //               // 예: 프렌치 디너의 와인잔 예외처리 (OrderAct 로직 반영)
  //               const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(svcItem.id);
  //               if (isFrenchDinner && isWineGlass) return null;

  //               // 수량이 0보다 큰 경우만 문자열로 변환 (기본 수량 사용)
  //               if (svcItem.defaultQuantity > 0) {
  //                   return `${svcItem.name}: ${svcItem.defaultQuantity}`;
  //               }
  //               return null;
  //           })
  //           .filter(Boolean) // null 제거
  //           .join(', ');

  //        // 기존 옵션 뒤에 서빙 아이템 문자열 이어 붙이기
  //        if (serviceItemsStr) {
  //            if (combinedOptionsStr) combinedOptionsStr += ', ';
  //            combinedOptionsStr += serviceItemsStr;
  //        }
  //     }

  //     return {
  //       menuName: menuData ? menuData.name : "N/A",
  //       serviceName: serviceData ? serviceData.name : "N/A",
  //       // ✅ [수정 2] 쉼표 대신 ' | ' 파이프 기호로 결합 (가독성 및 안전성 확보)
  //       options: optionsList.join(' | '), 
  //     };
  //   });

  //   // 2. deliveryInfo 변수 생성 (기존과 동일)
  //   const deliveryInfo = {
  //     address: selectedSource.address === 'default' 
  //       ? defaultInfo.address 
  //       : newInfo.address,
  //     name: selectedSource.name === 'default' 
  //       ? defaultInfo.name 
  //       : newInfo.name,
  //     creditCard: selectedSource.creditCard === 'default' 
  //       ? defaultInfo.creditCard 
  //       : newInfo.creditCard,
  //   };

  //   // 3. setop 변수 반환
  //   return {
  //     menu: menu,
  //     deliveryInfo: deliveryInfo
  //   };
  // }


  // static buildPurchaseSetop(
  //   cart, 
  //   selectedSource, 
  //   defaultInfo, 
  //   newInfo, 
  //   itemPriceLookup, 
  //   menuAndServeInstance
  // ) {
  //   // 1. menu 변수 생성
  //   const menu = cart.map(item => {
  //     const menuData = menuAndServeInstance.get(item.menuId);
  //     const serviceData = menuAndServeInstance.get(item.servingStyleId);
  //     return {
  //       menuName: menuData ? menuData.name : "N/A",
  //       serviceName: serviceData ? serviceData.name : "N/A",
  //       // ✅ [분리] renderOptions 로직 호출
  //       options: SetOption.renderOptions(item.options, itemPriceLookup),
  //     };
  //   });

  //   // 2. deliveryInfo 변수 생성
  //   const deliveryInfo = {
  //     address: selectedSource.address === 'default' 
  //       ? defaultInfo.address 
  //       : newInfo.address,
  //     name: selectedSource.name === 'default' 
  //       ? defaultInfo.name 
  //       : newInfo.name,
  //     creditCard: selectedSource.creditCard === 'default' 
  //       ? defaultInfo.creditCard 
  //       : newInfo.creditCard,
  //   };

  //   // 3. setop 변수 반환
  //   return {
  //     menu: menu,
  //     deliveryInfo: deliveryInfo
  //   };
  // }

  /**
   * 6. 로직: 주문 확인 페이지로 이동합니다.
   * @param {Function} navigate - React Router의 navigate 함수
   * @param {object} setop - 전송할 setop 데이터
   * @param {boolean} isBuyTrue - 결제 성공(유효성 통과) 여부
   */
  static go_order_check(navigate, setop, isBuyTrue) {
    if (!isBuyTrue) {
      console.error("결제 실패. 주문 페이지로 이동하지 않습니다.");
      return;
    }
    
    console.log("--- 주문 처리 페이지로 데이터 전송 ---");
    console.log(setop);

    navigate("/order", { state: { setop, isBuyTrue } });
  }
}

/**
 * OrderAct(주문 페이지)의 순수 비즈니스 로직을 담당하는 클래스.
 * React의 훅(Hooks)이나 상태(State)에 의존하지 않습니다.
 */
class OrderAct {
  /**
   * 1. 헬퍼: 메뉴 데이터(_menuDataCatalog)로부터
   * ID-이름/가격 룩업 테이블을 생성합니다.
   * (SetOption.buildItemPriceLookup와 동일한 기능)
   * @param {object} catalog - _menuDataCatalog 객체
   * @returns {object} { id: { name, price } } 형태의 룩업 객체
   */
  static buildItemPriceLookup(catalog) {
    const lookup = {};
    if (!catalog) return lookup;
    
    Object.values(catalog).forEach((set) => {
      set.items.forEach((item) => {
        if (!lookup[item.id]) {
          lookup[item.id] = { name: item.name, price: item.price };
        }
      });
    });
    return lookup;
  }

  /**
   * 2. 로직: 메뉴 선택 시, 모달에 표시할 데이터와 기본 옵션 맵을 생성합니다.
   * ('프렌치 디너' 와인 예외 처리 포함)
   * @param {object} menu - 선택된 원본 메뉴 객체
   * @returns {object} { selectedMenu: (필터링된 메뉴 객체), options: (옵션 맵) }
   */
  static prepareMenuSelection(menu) {
    let filteredItems = menu.items;
    
    // '프렌치 디너' 예외 처리: 와인 필터링
    if (menu.id === "dnnr_french") {
      filteredItems = menu.items.filter((it) => !it.name.includes("와인"));
    }

    // 기본 옵션 수량 맵 생성
    const optionMap = {};
    menu.items.forEach((it) => {
      optionMap[it.id] = (menu.id === "dnnr_french" && it.name.includes("와인")) 
        ? 0 
        : it.defaultQuantity;
    });

    return {
      selectedMenu: { ...menu, items: filteredItems },
      options: optionMap
    };
  }

  /**
   * 3. 로직: 장바구니에 아이템을 추가(수정)한 '새로운' 장바구니 배열을 반환합니다.
   * @param {Array} currentCart - 현재 cart 상태
   * @param {object} cartItem - 추가(수정)할 아이템
   * @param {number | null} editingIndex - 수정 중인 아이템의 인덱스
   * @returns {Array} 새로운 cart 배열
   */
  static getCartWithAddedItem(currentCart, cartItem, editingIndex) {
    if (editingIndex !== null) {
      // '수정' 모드
      return currentCart.map((item, idx) => 
        idx === editingIndex ? cartItem : item
      );
    } else {
      // '추가' 모드
      return [...currentCart, cartItem];
    }
  }

  /**
   * 4. 로직: 장바구니에서 아이템을 삭제한 '새로운' 장바구니 배열을 반환합니다.
   * @param {Array} currentCart - 현재 cart 상태
   * @param {number} indexToDelete - 삭제할 아이템의 인덱스
   * @returns {Array} 새로운 cart 배열
   */
  static getCartWithDeletedItem(currentCart, indexToDelete) {
    return currentCart.filter((_, idx) => idx !== indexToDelete);
  }

  /**
   * 5. 로직: 장바구니 아이템 '수정' 시, 모달에 채워 넣을 상태 데이터를 준비합니다.
   * @param {object} itemToEdit - 수정할 cart 아이템
   * @param {object} menuAndServeInstance - get() 메서드를 포함한 인스턴스
   * @returns {object} { selectedMenu, options, servingStyleId }
   */
  static prepareEditState(itemToEdit, menuAndServeInstance) {
    const menuData = menuAndServeInstance.get(itemToEdit.menuId);

    if (!menuData) {
      console.warn("prepareEditState: 메뉴 데이터를 찾지 못했습니다.", itemToEdit.menuId);
      // 데이터가 없어도 모달을 열기 위한 플레이스홀더 데이터 반환
      const placeholderMenu = {
        id: itemToEdit.menuId,
        name: itemToEdit.menuId || "알 수 없는 메뉴",
        items: [],
      };
      return {
        selectedMenu: placeholderMenu,
        options: itemToEdit.options || {},
        servingStyleId: itemToEdit.servingStyleId || ""
      };
    }

    // '프렌치 디너' 예외 처리를 다시 적용하여 모달에 표시
    let filteredItems = menuData.items;
    if (itemToEdit.menuId === "dnnr_french") {
      filteredItems = menuData.items.filter((it) => !it.name.includes("와인"));
    }
    const menuDataForModal = { ...menuData, items: filteredItems };

    return {
      selectedMenu: menuDataForModal,
      options: itemToEdit.options,
      servingStyleId: itemToEdit.servingStyleId
    };
  }

  /**
   * 6. 로직: 'PurchasePage'(장바구니)에 표시할 모든 데이터를 계산합니다.
   * 복잡한 계산, 필터링, 가격 합산을 모두 처리합니다.
   * @param {Array} cart - 현재 cart 상태
   * @param {object} menuAndServeInstance - get() 메서드를 포함한 인스턴스
   * @param {object} itemPriceLookup - 가격 룩업 테이블
   * @returns {object} { displayItems: (렌더링용 배열), grandTotal: (총합계) }
   */
  static calculatePurchasePageData(cart, menuAndServeInstance, itemPriceLookup) {
    let grandTotal = 0;

    const displayItems = cart.map((item, idx) => {
      const menuData = menuAndServeInstance.get(item.menuId);
      const serviceData = menuAndServeInstance.get(item.servingStyleId);

      if (!menuData || !serviceData) {
        return { key: idx, isValid: false };
      }

      let setTotalPrice = 0;
      const isFrenchDinner = item.menuId === "dnnr_french";

      // 메뉴 아이템 목록 계산
      const menuItemsList = Object.entries(item.options)
        .map(([id, qty]) => {
          if (qty === 0) return null;
          const itemInfo = itemPriceLookup[id] || { name: id, price: 0 };
          const itemTotal = itemInfo.price * qty;
          setTotalPrice += itemTotal;
          return {
            id,
            text: `${itemInfo.name}: ${itemInfo.price.toLocaleString()}원 x ${qty} = ${itemTotal.toLocaleString()}원`
          };
        })
        .filter(Boolean); // null 제거

      // 서비스 아이템 목록 계산 ('프렌치 디너' 와인잔 예외 처리)
      const serviceItemsList = serviceData.items
        .map((serviceItem) => {
          const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(serviceItem.id);
          const qty = (isFrenchDinner && isWineGlass) ? 0 : serviceItem.defaultQuantity;
          
          if (qty === 0) return null;
          
          const itemInfo = itemPriceLookup[serviceItem.id] || { name: serviceItem.id, price: 0 };
          const itemTotal = itemInfo.price * qty;
          setTotalPrice += itemTotal;
          return {
            id: serviceItem.id,
            text: `${itemInfo.name}: ${itemInfo.price.toLocaleString()}원 x ${qty} = ${itemTotal.toLocaleString()}원`
          };
        })
        .filter(Boolean); // null 제거

      grandTotal += setTotalPrice;

      return {
        key: idx,
        isValid: true,
        menuName: menuData.name,
        serviceName: serviceData.name,
        menuItems: menuItemsList,
        serviceItems: serviceItemsList,
        setTotal: setTotalPrice
      };
    });

    return { displayItems, grandTotal };
  }
}

export { QuickMenuOption, PastOrder, CustomerOrderTask, SetOption, OrderAct };
