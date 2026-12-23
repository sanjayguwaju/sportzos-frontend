import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { marketplaceApi, paymentsApi, reviewsApi, uploadsApi } from "@/api/services";
import { useAuth } from "@/contexts";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_pickup",
  "shipped",
  "delivered",
  "cancelled",
];

export default function MarketplacePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any>({ items: [] });
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "pickup">("delivery");
  const [shippingAddress, setShippingAddress] = useState(
    user?.city ? `${user.city}, Nepal` : "Kathmandu, Nepal"
  );
  const [phone, setPhone] = useState(user?.phone || "");

  // New Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    brand: "",
    category: "Equipment",
    sportType: "Futsal",
    price: "",
    stock: "10",
    description: "",
    imageUrl: "",
  });

  // Reviews
  const [reviewProduct, setReviewProduct] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
    if (user?.city && shippingAddress === "Kathmandu, Nepal") {
      setShippingAddress(`${user.city}, Nepal`);
    }
  }, [user]);

  const loadData = () => {
    marketplaceApi.products(search ? { search } : undefined).then((res) => setProducts(res.data.data || []));
    marketplaceApi.cart().then((res) => setCart(res.data.data || { items: [] }));
    marketplaceApi.orders().then((res) => setOrders(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadsApi.upload(file);
      setProductForm((prev) => ({ ...prev, imageUrl: res.data.data.url }));
      toast.success("Product photo uploaded");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await marketplaceApi.createProduct({
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
      });
      toast.success("Product listed!");
      setShowProductForm(false);
      setProductForm({
        name: "",
        brand: "",
        category: "Equipment",
        sportType: "Futsal",
        price: "",
        stock: "10",
        description: "",
        imageUrl: "",
      });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to list product");
    }
  };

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
      await marketplaceApi.checkoutCart({ shippingAddress, phone, fulfillmentType });
      toast.success("Order placed!");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Checkout failed");
    }
  };

  const payOrder = async (order: any, provider: "esewa" | "khalti") => {
    try {
      const init = await paymentsApi.initiate({
        referenceType: "order",
        referenceId: order._id,
        provider,
        amount: order.totalAmount,
        idempotencyKey: `order-${order._id}-${provider}`,
      });
      await paymentsApi.verify(init.data.data._id);
      toast.success(`Order paid via ${provider.toUpperCase()}!`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Payment failed");
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await marketplaceApi.updateOrderStatus(orderId, status);
      toast.success(`Order updated to ${status.replace(/_/g, " ")}`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const openReviews = (product: any) => {
    setReviewProduct(product);
    reviewsApi.list("product", product._id).then((res) => setReviews(res.data.data || []));
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProduct) return;
    try {
      await reviewsApi.create({
        targetType: "product",
        targetId: reviewProduct._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted");
      setReviewComment("");
      openReviews(reviewProduct);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    }
  };

  const cartTotal = (cart?.items || []).reduce(
    (sum: number, i: any) => sum + (i.product?.price || 0) * i.quantity,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Sports Marketplace</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            List sports gear, shop with cart checkout, pay online, and track fulfillment.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadData()}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <button
            onClick={() => setShowProductForm(!showProductForm)}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {showProductForm ? "Close Form" : "Add Product"}
          </button>
        </div>
      </div>

      {showProductForm && (
        <form
          onSubmit={createProduct}
          className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2 dark:border-gray-800 dark:bg-white/3"
        >
          <input
            required
            placeholder="Product Name"
            value={productForm.name}
            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="Brand (optional)"
            value={productForm.brand}
            onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Category (e.g. Footwear, Equipment)"
            value={productForm.category}
            onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Sport Type (e.g. Futsal, Cricket)"
            value={productForm.sportType}
            onChange={(e) => setProductForm({ ...productForm, sportType: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Price (NPR)"
            value={productForm.price}
            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Stock Quantity"
            value={productForm.stock}
            onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Product description"
            value={productForm.description}
            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
              Product Photo:
              <input type="file" accept="image/*" onChange={handleProductImageUpload} className="ml-2 text-xs" />
            </label>
            {uploading && <span className="text-xs text-brand-500">Uploading...</span>}
            {productForm.imageUrl && <span className="text-xs text-emerald-600">Uploaded ✓</span>}
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowProductForm(false)} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
              List Product
            </button>
          </div>
        </form>
      )}

      {reviewProduct && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4 dark:border-gray-800 dark:bg-white/3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Reviews — {reviewProduct.name}
            </h2>
            <button onClick={() => setReviewProduct(null)} className="text-xs text-gray-500">
              Close
            </button>
          </div>
          <form onSubmit={submitReview} className="flex flex-wrap gap-3">
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
            <input
              required
              placeholder="Write your product review..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="flex-1 rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white">
              Submit Review
            </button>
          </form>
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {reviews.map((r) => (
              <div key={r._id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-white">{r.user?.name || "Buyer"}</span>
                  <span className="text-xs font-semibold text-amber-500">{"★".repeat(r.rating)}</span>
                </div>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{r.comment}</p>
              </div>
            ))}
            {!reviews.length && <p className="text-xs text-gray-500">No reviews yet.</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
            >
              <div>
                {p.imageUrl && (
                  <img src={p.imageUrl} alt={p.name} className="mb-3 h-36 w-full rounded-xl object-cover" />
                )}
                <h3 className="font-semibold text-gray-900 dark:text-white">{p.name}</h3>
                <p className="text-xs text-gray-500">
                  {p.brand ? `${p.brand} · ` : ""}
                  {p.category} · {p.sportType}
                </p>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{p.description}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                <div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">NPR {p.price}</span>
                  <span className="ml-2 text-xs text-gray-500">({p.stock} in stock)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openReviews(p)}
                    className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                  >
                    Reviews
                  </button>
                  <button
                    disabled={p.stock < 1}
                    onClick={() => addToCart(p._id)}
                    className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                  >
                    Add to Cart
                  </button>
                </div>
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
              <select
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value as "delivery" | "pickup")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <option value="delivery">Home Delivery</option>
                <option value="pickup">Store Pickup</option>
              </select>
              <input
                required
                placeholder="Shipping / Pickup Address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              <input
                required
                placeholder="Contact Phone"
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
              <div key={o._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {o.orderNumber} · {o.items?.map((i: any) => `${i.name} x${i.quantity}`).join(", ")}
                  </p>
                  <p className="text-xs text-gray-500">
                    {o.fulfillmentType} · {o.shippingAddress} · Payment: {o.paymentStatus}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-900 dark:text-white">NPR {o.totalAmount}</span>
                  {o.paymentStatus === "unpaid" && o.status !== "cancelled" && (
                    <>
                      <button
                        onClick={() => payOrder(o, "esewa")}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        eSewa
                      </button>
                      <button
                        onClick={() => payOrder(o, "khalti")}
                        className="rounded-md bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Khalti
                      </button>
                    </>
                  )}
                  {user?.role === "admin" ? (
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs capitalize dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {o.status.replace(/_/g, " ")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
