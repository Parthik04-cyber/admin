import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets';

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);

  const fetchAllOrders = useCallback(async () => {
    if (!token) {
      toast.error('No authentication token found');
      return;
    }
    
    try {
      console.log('Fetching orders with token:', token); // Debug log
      const response = await axios.post(backendUrl + '/api/order/list', {}, {
        headers: { token }
      });
      
      console.log('Orders response:', response.data); // Debug log
      
      if (response.data.success) {
        setOrders(response.data.orders.reverse());
        toast.success(`Loaded ${response.data.orders.length} orders`);
      } else {
        toast.error(response.data.message || 'Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response && error.response.status === 404) {
        toast.error('Order list endpoint not found. The backend needs to be updated with the new order system.');
        setOrders([]); // Set empty orders array
      } else if (error.response) {
        toast.error(`Server error: ${error.response.data.message || error.response.status}`);
      } else if (error.request) {
        toast.error('Network error: Could not connect to server');
      } else {
        toast.error(`Error: ${error.message}`);
      }
    }
  }, [token]);

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(backendUrl + '/api/order/status', {
        orderId,
        status: event.target.value
      }, { headers: { token } });
      
      if (response.data.success) {
        toast.success('Order status updated');
        await fetchAllOrders();
      } else {
        toast.error(response.data.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllOrders();
    }
  }, [token, fetchAllOrders]);

  return (
    <div>
      <h3 className="mb-4 text-xl font-semibold">Order Management</h3>
      
      {/* Add refresh button */}
      <button 
        onClick={fetchAllOrders}
        className="px-4 py-2 mb-4 text-white bg-blue-500 rounded hover:bg-blue-600"
      >
        Refresh Orders
      </button>
      
      {/* Show loading state */}
      {orders.length === 0 ? (
        <div className="p-4 text-center text-gray-500">
          <p>No orders found.</p>
          <p className="text-sm mt-2">This could be because:</p>
          <ul className="text-sm mt-2 text-left max-w-md mx-auto">
            <li>• No orders have been placed yet</li>
            <li>• The backend order system needs to be deployed to production</li>
            <li>• There's a connectivity issue</li>
          </ul>
          <button 
            onClick={fetchAllOrders}
            className="px-4 py-2 mt-4 text-white bg-blue-500 rounded hover:bg-blue-600"
          >
            Retry Loading Orders
          </button>
          <div className="mt-4 p-4 bg-yellow-100 rounded">
            <p className="text-sm text-yellow-800">
              <strong>For Production:</strong> The backend needs to be updated with the new order endpoints. 
              Contact the developer to deploy the latest backend code.
            </p>
          </div>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-sm text-gray-600">Total Orders: {orders.length}</p>
          {orders.map((order, index) => (
            <div className='grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700' key={index}>
              <img className='w-12' src={assets.parcel_icon} alt="" />
              <div>
                <div>
                  {order.items.map((item, idx) => {
                    if (idx === order.items.length - 1) {
                      return <p className='py-0.5' key={idx}> {item.name} x {item.quantity} <span> {item.size} </span> </p>
                    }
                    else {
                      return <p className='py-0.5' key={idx}> {item.name} x {item.quantity} <span> {item.size} </span> , </p>
                    }
                  })}
                </div>
                <p className='mt-3 mb-2 font-medium'>{order.address.firstName + " " + order.address.lastName}</p>
                <div>
                  <p>{order.address.street + ","}</p>
                  <p>{order.address.city + ", " + order.address.state + ", " + order.address.country + ", " + order.address.zipcode}</p>
                </div>
                <p>{order.address.phone}</p>
              </div>
              <div>
                <p className='text-sm sm:text-[15px]'>Items : {order.items.length}</p>
                <p className='mt-3'>Method : {order.paymentMethod}</p>
                <p>Payment : {order.payment ? 'Done' : 'Pending'}</p>
                <p>Date : {new Date(order.date).toLocaleDateString()}</p>
              </div>
              <p className='text-sm sm:text-[15px]'>{currency(order.amount)}</p>
              <select onChange={(event) => statusHandler(event, order._id)} value={order.status} className='p-2 font-semibold'>
                <option value="Order Placed">Order Placed</option>
                <option value="Packing">Packing</option>
                <option value="Shipped">Shipped</option>
                <option value="Out for delivery">Out for delivery</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;