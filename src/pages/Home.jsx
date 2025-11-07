import OrderAct from "./Customer/OrderAct"
import React, { useState } from "react";
import ChefAct from "../pages/Chef/ChefAct";
import CustomerUI from "../pages/Customer/CustomerUI";
import DeliveryTask from "../pages/Delivery/DeliveryTask";

export default function Home() {
  // 1. userType state를 생성하고, 기본값을 'customer'로 설정합니다.
  const [userType, setUserType] = useState('customer');

  // 2. 버튼 클릭 시 userType state를 변경하는 핸들러 함수들입니다.
  const selectCustomer = () => setUserType('customer');
  const selectChef = () => setUserType('chef');
  const selectDeliver = () => setUserType('deliver');

  return (
    <div>
      <header style={{ padding: '10px', background: '#f0f0f0', borderBottom: '1px solid #ccc' }}>
        <p>
          현재 사용자 타입: <strong>{userType}</strong>
        </p>
        {/* 3. 각 버튼에 onClick 이벤트 핸들러를 연결합니다. */}
        <button onClick={selectCustomer} style={userType === 'customer' ? { fontWeight: 'bold' } : {}}>
          customer
        </button>
        <button onClick={selectChef} style={userType === 'chef' ? { fontWeight: 'bold' } : {}}>
          chef
        </button>
        <button onClick={selectDeliver} style={userType === 'deliver' ? { fontWeight: 'bold' } : {}}>
          deliver
        </button>
      </header>

      {/* 4. userType이 'customer'일 때만 MenuOption 컴포넌트가 렌더링됩니다. */}
      {userType === 'customer' && <CustomerUI />}
      {userType === 'chef' && <ChefAct />}
      {userType === 'deliver' && <DeliveryTask />}
      {/* 참고: userType에 따라 다른 컴포넌트를 보여줄 수도 있습니다.
        예를 들어, OrderPage를 customer일 때만 보여주려면:
        {userType === 'customer' && <OrderPage />}
      */}

      {/* 주석 처리된 OrderPage는 그대로 둡니다. */}
      {/* <OrderPage></OrderPage> */}
    </div>
  );
}

// Home.jsx (Good Example)
// import CustomerUI from './CustomerUI';
// // ...

// function Home() {
//   const { userType } = useAuth(); // 'customer', 'chef', 'driver'

//   // ✅ Home.jsx는 어떤 UI를 "전체"로 보여줄지만 결정. (깔끔함)
//   if (userType === 'customer') {
//     return <CustomerUI />; 
//   } else if (userType === 'chef') {
//     return <ChefAct />;
//   } else if (userType === 'driver') {
//     return <DriverAct />;
//   }
  
//   return <LoginPage />; // 기본값
// }

// export default function Home() {

//     return(
//         <div>
//             <header>
//                 <p>사용자타입</p>
//                 <button>customer</button>
//                 < button>chef</button>
//                 <button>deliver</button>
//             </header>
//             <MenuOption></MenuOption>
//             {/* <OrderPage></OrderPage> */}
//         </div>
//     )
// }