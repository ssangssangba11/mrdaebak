// ✅ Supabase 클라이언트 import (경로 가정)
import { supabase } from '../../Server'; 
/**
 * 'orders' 테이블 관련 Supabase 데이터베이스 로직을 처리하는 서비스 클래스
 * (React에 의존하지 않습니다)
 */
export class OrderService {
  /**
   * Supabase 'orders' 테이블에 새 주문을 생성합니다.
   *
   * @param {string} orderId 
   * @param {object} setop 
   * @param {boolean} isBuyTrue 
   * @param {string} orderStatus 
   * @param {string} orderDate

   * @returns {Promise<{ error: object | null }>} - Supabase 응답 결과
   */
  async createOrder(orderId, setop, isBuyTrue, orderStatus, orderDate, userId) {
    console.log("Supabase에 주문 저장 시도:", orderId);
    console.log("저장할 유저 ID:", userId); // 디버깅용 로그 추가
    // [중요]
    // 이 함수는 React의 상태(setError, setIsLoading 등)를 직접 조작하지 않습니다.
    // 오직 DB 작업을 수행하고 그 결과를 '반환'합니다.
    const { error } = await supabase
      .from('orders')
      .insert({
        order_id: orderId,
        setop_data: setop,
        payment_success: isBuyTrue,
        order_status: orderStatus,
        order_date: orderDate,
        id: userId //유저아이디임. 상우님 변수명인 id와 통일함.
      });

    if (error) {
      console.error("Supabase 저장 실패:", error.message);
    } else {
      console.log("Supabase 저장 성공:", orderId);
    }

    // 컴포넌트(useEffect)가 이 결과를 받아 상태를 업데이트할 수 있도록 반환
    return { error };
  }

  /**
   * 주문 상태만 별도로 업데이트하는 함수
   * * @param {string} orderId 
   * @param {string} status 
   * @returns {Promise<{ error: object | null }>} - Supabase 응답 결과
   */
  async updateStatus(orderId, status) {
    console.log(`Supabase 주문 [${orderId}] 상태 업데이트 시도:`, status);

    const { error } = await supabase
      .from('orders')
      .update({ order_status: status })
      .eq('order_id', orderId);
      
    if (error) {
      console.error("Supabase 상태 업데이트 실패:", error.message);
    } else {
      console.log("Supabase 상태 업데이트 성공.");
    }
      
    // 컴포넌트에 결과를 반환
    return { error };
  }
}

export class ChefTask {
  #supabase;

  /**
   * @param {object} supabaseClient - Supabase 클라이언트 인스턴스
   */
  constructor(supabaseClient) {
    if (!supabaseClient) {
      throw new Error("Supabase 클라이언트가 필요합니다.");
    }
    this.#supabase = supabaseClient;
  }

  /**
   * ✅ [추가]
   * '(커피 한 잔: 1, 샐러드: 2)' 형태의 문자열을
   * Map 객체(Map<"커피 한 잔", 1>, <"샐러드", 2>)로 파싱합니다.
   * @param {string} optionsStr - "(키: 값, ...)" 형태의 문자열
   * @returns {Map<string, number>} 파싱된 재고 맵
   */
  #parseOptionsString(optionsStr) {
    const map = new Map();
    if (!optionsStr || optionsStr.length <= 2) {
      // 비어있거나 '()' 형태이면 빈 맵 반환
      return map;
    }

    try {
      // 1. 괄호 제거: "(커피: 1, 샐러드: 2)" -> "커피: 1, 샐러드: 2"
      const cleanedStr = optionsStr.slice(1, -1);

      // 2. 쉼표(,) 기준으로 분리: ["커피: 1", " 샐러드: 2"]
      const pairs = cleanedStr.split(',');

      for (const pair of pairs) {
        // 3. 콜론(:) 기준으로 분리 및 공백 제거
        const parts = pair.split(':');
        if (parts.length === 2) {
          const name = parts[0].trim(); // " 샐러드" -> "샐러드"
          const qty = parseInt(parts[1].trim(), 10); // " 2" -> 2

          if (name && !isNaN(qty) && qty > 0) {
            // 4. 맵에 추가 (중복 이름이 있을 경우 합산)
            map.set(name, (map.get(name) || 0) + qty);
          }
        }
      }
    } catch (e) {
      console.error(`[재고 파싱 오류] 문자열: "${optionsStr}"`, e);
    }

    return map;
  }

  /**
   * ✅ [추가]
   * 주문(order) 객체를 받아, 모든 메뉴의 'options'를 순회하며
   * 차감해야 할 총 재고 맵을 생성합니다.
   * @param {object} order - 주문 객체 (setop_data.menu 포함)
   * @returns {Map<string, number>} 차감할 총 재고 맵
   */
  #aggregateStockFromOrder(order) {
    const aggregatedStock = new Map();

    if (!order?.setop_data?.menu) {
      console.warn("주문 객체에 'setop_data.menu'가 없습니다.");
      return aggregatedStock;
    }

    // 주문에 포함된 모든 메뉴 아이템 순회
    for (const item of order.setop_data.menu) {
      // 각 아이템의 options 문자열 파싱
      const itemStock = this.#parseOptionsString(item.options);

      // 파싱된 결과를 총 재고 맵에 합산
      for (const [name, qty] of itemStock.entries()) {
        aggregatedStock.set(
          name,
          (aggregatedStock.get(name) || 0) + qty
        );
      }
    }

    return aggregatedStock;
  }

  /**
   * ✅ [추가]
   * 주문 객체를 받아, 필요한 재고를 집계하고
   * Supabase RPC를 호출하여 재고를 일괄 차감합니다.
   * @param {object} order - 주문 객체
   */
  async deductStock(order) {
    // 1. 주문에서 차감할 총 재고 집계
    const stockMap = this.#aggregateStockFromOrder(order);

    if (stockMap.size === 0) {
      console.log("차감할 재고가 없습니다. (options가 비어있음)");
      return { data: null, error: null };
    }

    // 2. RPC에 보낼 JSON 객체로 변환 (Map -> { "커피 한 잔": 1, "샐러드": 2 })
    const stockUpdatePayload = Object.fromEntries(stockMap);

    console.log("재고 차감 시도:", stockUpdatePayload);

    // 3. Supabase RPC('decrement_stock_items') 호출
    const { data, error } = await this.#supabase.rpc('decrement_stock_items', {
      items_to_decrement: stockUpdatePayload,
    });

    if (error) {
      console.error("Supabase 재고 차감 실패:", error.message);
      return { data: null, error };
    }

    console.log("Supabase 재고 차감 성공:", data);
    return { data, error: null };
  }

  /**
   * ✅ [추가] 현재 재고 현황을 가져옵니다.
   * 테이블명: 'menuitems' (데이터베이스 실제 테이블명에 맞춰 수정 필요)
   */
  async fetchCurrentStock() {
    // 예시: 이름(name)과 재고(stock)만 가져오기
    const { data, error } = await this.#supabase
      .from('menuitems') 
      .select('name, stock')
      .order('name', { ascending: true }); // 이름순 정렬

    if (error) {
      console.error("재고 조회 실패:", error.message);
      return { data: [], error };
    }

    return { data, error: null };
  }

  /**
   * ✅ [기존 로직]
   * 완료되지 않은 주문을 오래된 순으로 가져옵니다.
   */
  async fetchPendingOrders() {
    // ... (기존 코드와 동일) ...
    const { data, error } = await this.#supabase
      .from('orders')
      .select('*')
      .eq('finished_cook', false)
      .order('order_date', { ascending: true });

    if (error) {
      console.error("Supabase 주문 조회 실패:", error.message);
      return { data: null, error };
    }
    
    return { data, error: null };
  }

  /**
   * ✅ [기존 로직]
   * 주문의 요리를 완료하고 배달원을 지정합니다.
   */
  async markOrderComplete(orderId, driverId) {
    // ... (기존 코드와 동일) ...
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        finished_cook: true,
        selected_deliver: driverId,
        order_status: 'confirmed'
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase 주문 업데이트 실패:", error.message);
      return { data: null, error };
    }

    return { data: data[0], error: null };
  }
}

// 배달 직원 데이터 (기존 로직 유지, ID를 smallint에 맞춰 숫자로 변경)
export const mockDrivers = [
  { id: 1, name: '김배달', status: 'busy' },
  { id: 2, name: '이신속', status: 'available' },
  { id: 3, name: '박총알', status: 'available' },
  { id: 4, name: '최기사', status: 'busy' },
  { id: 5, name: '최기사', status: 'busy' },
];
// ================================================================
// (HELPER) 주문 상태 텍스트 변환 (요청 사항)
// ================================================================

export function getStatusText(status) {
  switch (status) {
    case "confirmed":
      return "주문 제작 중 (결제 완료)"; // 셰프가 완료했으나 배달 시작 전
    case "shipping":
      return "배송 중";
    case "delivered":
      return "배달 완료";
    case "completed":
      return "수령 완료";
    default:
      return status;
  }
}

// ================================================================
// 1. DeliverTask 클래스 (비즈니스 로직)
// ================================================================

/**
 * 배달원의 작업을 관리하는 클래스 (Supabase 데이터 핸들링)
 */
export class DeliverTask {
  #supabase;

  /**
   * @param {object} supabaseClient - Supabase 클라이언트 인스턴스
   */
  constructor(supabaseClient) {
    if (!supabaseClient) {
      throw new Error("Supabase 클라이언트가 필요합니다.");
    }
    this.#supabase = supabaseClient;
  }

  /**
   * ✅ [요청사항 반영]
   * 특정 배달원에게 할당된, '아직 배달 완료되지 않은' 주문 목록을
   * 가장 오래된 순(order_date 오름차순)으로 가져옵니다.
   * (셰프가 요리 완료(finished_cook=true)하고, 배달원(selected_deliver)을 지정한 건)
   *
   * @param {number} driverId - 배달원 ID (smallint)
   */
  async fetchAssignedOrders(driverId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .select('*') // 모든 컬럼
      .eq('selected_deliver', driverId) // (1) 나에게 배정됨
      .eq('finished_cook', true) // (2) 요리 완료됨
      //comfirmed, shipping만 보이는 상태.
      .neq('order_status', 'delivered') // (3) '배달 완료'가 아닌 모든 건
      .neq('order_status', 'completed') // '수령 완료'도 제외하려면 추가
      .order('order_date', { ascending: true }); // (4) 오래된 순 정렬

    if (error) {
      console.error("Supabase 배달 목록 조회 실패:", error.message);
      return { data: null, error };
    }

    return { data, error: null };
  }

  /**
   * ✅ [요청 함수: check_deliver]
   * 주문 상태를 'shipping'(배송 중)으로 변경합니다.
   *
   * @param {string} orderId - 주문 UUID
   */
  async startDelivery(orderId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        order_status: 'shipping',
        // got_order: true // (필요시) 배달원이 주문을 '수락'했음을 표시
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase '배달 시작' 업데이트 실패:", error.message);
      return { data: null, error };
    }
    return { data: data[0], error: null };
  }

  /**
   * ✅ [요청 함수: complete_deliver]
   * 주문 상태를 'delivered'(배달 완료)로 변경합니다.
   * (nowDelivery가 3일시 -> DB 상태 전환)
   *
   * @param {string} orderId - 주문 UUID
   */
  async completeDelivery(orderId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        order_status: 'delivered',
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase '배달 완료' 업데이트 실패:", error.message);
      return { data: null, error };
    }
    return { data: data[0], error: null };
  }
}