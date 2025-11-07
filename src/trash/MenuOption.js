class MenuOption {
  // 생성자에서 dataService (MenuAndServe 인스턴스)를 받도록 수정
  constructor(dataService) {
    this.dataService = dataService; // 주입된 인스턴스 저장
    this.menu = []; // 선택된 메뉴 세트(dnnr, srv 세트)
    this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } }; // 4개 중 하나
    this.srv = ""; // 3개 서빙 스타일 중 하나
    this.cart = []; // 장바구니
    this.showPurchase = false; // 구매 페이지 표시 여부
  }

  // OrderPage가 요청하는 메서드 (데이터 프록시)
  getMenuList() {
    return this.dataService.getMenus();
  }

  // OrderPage가 요청하는 메서드 (데이터 프록시 + 가공)
  getServingStyles() {
    return this.dataService.getServices().map((service) => service.name);
  }

  /** =====================
   *  메뉴 선택 관련
   * ===================== */
  sel_dnnr(menuObj) {
    // menuObj: { id, name, img }
    this.dnnr = {
      id: menuObj.id,
      name: menuObj.name,
      options: { steak: 0, wine: 0, bread: 0 },
    };
  }

  sel_srv(servingStyle) {
    // servingStyle: 문자열 ("Dine-in" | "Take-out" | "Delivery")
    this.srv = servingStyle;
  }

  /** =====================
   *  옵션 수량 변경
   * ===================== */
  handleOptionChange(item, delta) {
    // item: "steak" | "wine" | "bread"
    // delta: +1 or -1
    const newVal = Math.max(0, this.dnnr.options[item] + delta);
    this.dnnr.options[item] = newVal;
  }

  /** =====================
   *  장바구니 관리
   * ===================== */
  addToCart() {
    if (!this.dnnr.name || !this.srv) {
      console.warn("메뉴와 서빙 스타일을 선택해주세요!"); // alert() 대신 console.warn 사용
      return;
    }

    const newItem = {
      menu: this.dnnr.name,
      options: { ...this.dnnr.options },
      servingStyle: this.srv,
    };

    this.cart.push(newItem);
    this.menu.push({ dnnr: this.dnnr, srv: this.srv });

    // 선택 초기화
    this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } };
    this.srv = "";
  }

  /** =====================
   *  음성 주문 (더미)
   * ===================== */
  voice_order() {
    // 나중에 음성 인식 로직 연결
    console.log("음성 주문 기능 준비 중...");
  }

  parsing_voice_order() {
    // 음성 파싱 로직
    console.log("음성 파싱 기능 준비 중...");
  }

  /** =====================
   *  전체 메뉴 반환
   * ===================== */
  ordered_menu() {
    return this.menu;
  }

  /** =====================
   *  구매 페이지 이동
   * ===================== */
  go_buy_page() {
    this.showPurchase = true;
    return this.cart;
  }

  /** =====================
   *  구매 페이지 닫기
   * ===================== */
  close_buy_page() {
    this.showPurchase = false;
  }
}

export default new MenuOption();

// MenuOption.js

// class MenuOption {
//   constructor() {
//     this.menu = []; // 선택된 메뉴 세트(dnnr, srv 세트)
//     this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } }; // 4개 중 하나
//     this.srv = ""; // 3개 서빙 스타일 중 하나
//     this.cart = []; // 장바구니
//     this.showPurchase = false; // 구매 페이지 표시 여부
//   }

//   /** =====================
//    *  메뉴 선택 관련
//    * ===================== */
//   sel_dnnr(menuObj) {
//     // menuObj: { id, name, img }
//     this.dnnr = {
//       id: menuObj.id,
//       name: menuObj.name,
//       options: { steak: 0, wine: 0, bread: 0 },
//     };
//   }

//   sel_srv(servingStyle) {
//     // servingStyle: 문자열 ("Dine-in" | "Take-out" | "Delivery")
//     this.srv = servingStyle;
//   }

//   /** =====================
//    *  옵션 수량 변경
//    * ===================== */
//   handleOptionChange(item, delta) {
//     // item: "steak" | "wine" | "bread"
//     // delta: +1 or -1
//     const newVal = Math.max(0, this.dnnr.options[item] + delta);
//     this.dnnr.options[item] = newVal;
//   }

//   /** =====================
//    *  장바구니 관리
//    * ===================== */
//   addToCart() {
//     if (!this.dnnr.name || !this.srv) {
//       alert("메뉴와 서빙 스타일을 선택해주세요!");
//       return;
//     }

//     const newItem = {
//       menu: this.dnnr.name,
//       options: { ...this.dnnr.options },
//       servingStyle: this.srv,
//     };

//     this.cart.push(newItem);
//     this.menu.push({ dnnr: this.dnnr, srv: this.srv });

//     // 선택 초기화
//     this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } };
//     this.srv = "";
//   }

//   /** =====================
//    *  음성 주문 (더미)
//    * ===================== */
//   voice_order() {
//     // 나중에 음성 인식 로직 연결
//     console.log("음성 주문 기능 준비 중...");
//   }

//   parsing_voice_order() {
//     // 음성 파싱 로직
//     console.log("음성 파싱 기능 준비 중...");
//   }

//   /** =====================
//    *  전체 메뉴 반환
//    * ===================== */
//   ordered_menu() {
//     return this.menu;
//   }

//   /** =====================
//    *  구매 페이지 이동
//    * ===================== */
//   go_buy_page() {
//     this.showPurchase = true;
//     return this.cart;
//   }

//   /** =====================
//    *  구매 페이지 닫기
//    * ===================== */
//   close_buy_page() {
//     this.showPurchase = false;
//   }
// }

// // 맨 아래에
// export default new MenuOption(); // 클래스 선언은 그대로 두고 인스턴스를 export

