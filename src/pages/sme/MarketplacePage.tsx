import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { marketplaceApi } from "@/api/services";

export default function MarketplacePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any>({ items: [] });
  const [orders, setOrders] = useState<any[]>([]);
  const [shippingAddress, setShippingAddress] = useState("Kathmandu, Nepal");
  const [phone, setPhone] = useState("9800000005");

  const loadData = () => {
    marketplaceApi.products().then((res) => setProducts(res.data.data || []));
    marketplaceApi.cart().then((res) => setCart(res.data.data || { items: [] }));
    marketplaceApi.orders().then((res) => setOrders(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = async (productId: string) => {
    try {
      await marketplaceApi.addToCart(productId, 1);
      toast.success("Added to cart");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
    }
  };

  const removeFromCart = async (productId: string) => {
    await marketplaceApi.removeFromCart(productId);
    loadData();
  };

  const checkout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await marketplaceApi.checkoutCart({ shippingAddress, phone, fulfillmentType: "delivery" });
      toast.success("Order placed!");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Checkout failed");
    }
  };

  const cartTotal = (cart?.items || []).reduce(
    (sum: number, i: any) => sum + (i.product?.price || 0) * i.quantity,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Sports Marketplace</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Shop sports gear, manage your cart, and track orders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
            >
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{p.name}</h3>
                <p className="text-xs text-gray-500">
                  {p.brand ? `${p.brand} · ` : ""}
                  {p.category} · {p.sportType}
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{p.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                <div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">NPR {p.price}</span>
                  <span className="ml-2 text-xs text-gray-500">({p.stock} in stock)</span>
                </div>
                <button
                  disabled={p.stock < 1}
                  onClick={() => addToCart(p._id)}
                  className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Your Cart</h2>
          {!cart?.items?.length ? (
            <p className="text-sm text-gray-500">Your cart is empty.</p>
          ) : (
            <form onSubmit={checkout} className="space-y-4">
              <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
                {cart.items.map((item: any) => (
                  <div key={item.product?._id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{item.product?.name}</p>
                      <p className="text-xs text-gray-500">
                        NPR {item.product?.price} × {item.quantity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product?._id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 text-sm font-bold dark:border-gray-800">
                <span>Total</span>
                <span>NPR {cartTotal.toLocaleString()}</span>
              </div>
              <input
                required
                placeholder="Shipping Address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              <input
                required
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-brand-500 py-2 text-sm font-semibold text-white hover:bg-brand-600"
              >
                Checkout Cart
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Recent Orders</h2>
        {!orders.length ? (
          <p className="text-sm text-gray-500">No orders placed yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {orders.map((o) => (
              <div key={o._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {o.orderNumber} · {o.items?.map((i: any) => `${i.name} x${i.quantity}`).join(", ")}
                  </p>
                  <p className="text-xs text-gray-500">
                    {o.fulfillmentType} · {o.shippingAddress}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900 dark:text-white">NPR {o.totalAmount}</span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
