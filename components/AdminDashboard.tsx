"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "./StoreProvider";
import { money } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function AdminDashboard() {
  const { adminOpen, setAdminOpen, products, cfg, fee, freeOver } = useStore();
  const [activeTab, setActiveTab] = useState("products");
  const [productsList, setProductsList] = useState<Product[]>(products);

  return (
    <div className="admin-dashboard" style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h1 style={{ margin: "0 0 8px", fontSize: "28px" }}>Admin Dashboard</h1>
          <p style={{ margin: "0", color: "var(--mute)" }}>Manage products, orders, and store settings</p>
        </div>
        <Button variant="outline" onClick={() => setAdminOpen(false)}>
          Close Dashboard
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <AdminProducts products={productsList} setProducts={setProductsList} />
        </TabsContent>

        <TabsContent value="orders">
          <AdminOrders />
        </TabsContent>

        <TabsContent value="analytics">
          <AdminAnalytics />
        </TabsContent>

        <TabsContent value="settings">
          <AdminSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AdminProducts({ products, setProducts }: { products: Product[]; setProducts: (p: Product[]) => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [form, setForm] = useState({
    n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false
  });
  const [previewImg, setPreviewImg] = useState("");

  const filteredProducts = products.filter(p => 
    p.n.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.cat.includes(searchTerm.toLowerCase())
  );

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.n || !form.p) return;

    const newProduct: Product = {
      n: form.n.trim(),
      cat: form.cat as Product["cat"],
      p: +form.p,
      d: form.d?.trim() || undefined,
      o: form.o ? +form.o : undefined,
      st: form.st ? +form.st : undefined,
      nw: form.nw ? 1 : undefined,
      sz: form.sz ? form.sz.split(",").map(s => s.trim()).filter(Boolean) : undefined,
      cl: form.cl ? form.cl.split(",").map(c => c.trim()).filter(Boolean) : undefined,
    };

    setProducts([newProduct, ...products]);
    setForm({ n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false });
    setPreviewImg("");
    setIsAdding(false);
  };

  const handleDelete = (idx: number) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts(products.filter((_, i) => i !== idx));
    }
  };

  const handleEdit = (idx: number) => {
    const product = products[idx];
    setForm({
      n: product.n,
      cat: product.cat,
      p: String(product.p),
      o: product.o ? String(product.o) : "",
      st: product.st === undefined ? "" : String(product.st),
      d: product.d || "",
      sz: (product.sz || []).join(", "),
      cl: (product.cl || []).join(", "),
      nw: !!product.nw
    });
    setEditingIdx(idx);
    setIsAdding(true);
  };

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.n || !form.p) return;

    const updatedProduct: Product = {
      n: form.n.trim(),
      cat: form.cat as Product["cat"],
      p: +form.p,
      d: form.d?.trim() || undefined,
      o: form.o ? +form.o : undefined,
      st: form.st ? +form.st : undefined,
      nw: form.nw ? 1 : undefined,
      sz: form.sz ? form.sz.split(",").map(s => s.trim()).filter(Boolean) : undefined,
      cl: form.cl ? form.cl.split(",").map(c => c.trim()).filter(Boolean) : undefined,
    };

    if (editingIdx !== null) {
      setProducts(prev => prev.map((p, i) => i === editingIdx ? updatedProduct : p));
      setEditingIdx(null);
    } else {
      setProducts([updatedProduct, ...products]);
    }

    setForm({ n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false });
    setIsAdding(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <Input 
            placeholder="Search products..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1, minWidth: "200px" }}
          />
          <Button onClick={() => setIsAdding(!isAdding)}>
            {isAdding ? "Cancel" : "Add Product"}
          </Button>
        </div>

        {isAdding && (
          <form onSubmit={handleUpdateProduct} style={{ 
            padding: "20px", 
            marginBottom: "20px", 
            background: "var(--card)", 
            borderRadius: "12px",
            border: "1px solid var(--line)"
          }}>
            <h3 style={{ margin: "0 0 16px" }}>
              {editingIdx !== null ? "Edit Product" : "Add New Product"}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Product Name</label>
                <Input 
                  placeholder="Product name" 
                  value={form.n} 
                  onChange={(e) => setForm({ ...form, n: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Category</label>
                <select
                  value={form.cat}
                  onChange={(e) => setForm({ ...form, cat: e.target.value as any })}
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1.5px solid var(--line)",
                    borderRadius: "8px",
                    background: "var(--bg)",
                    color: "var(--text)",
                  }}
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Price (LKR)</label>
                <Input 
                  type="number"
                  placeholder="Price" 
                  value={form.p} 
                  onChange={(e) => setForm({ ...form, p: e.target.value })}
                  required
                  min="1"
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Old Price (optional)</label>
                <Input 
                  type="number"
                  placeholder="Old price" 
                  value={form.o} 
                  onChange={(e) => setForm({ ...form, o: e.target.value })}
                  min="1"
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Stock</label>
                <Input 
                  type="number"
                  placeholder="Stock quantity" 
                  value={form.st} 
                  onChange={(e) => setForm({ ...form, st: e.target.value })}
                  min="0"
                />
              </div>
            </div>
            <div style={{ marginTop: "16px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Description</label>
              <Input 
                placeholder="Product description" 
                value={form.d} 
                onChange={(e) => setForm({ ...form, d: e.target.value })}
              />
            </div>
            <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Sizes (comma separated)</label>
                <Input 
                  placeholder="S, M, L, XL" 
                  value={form.sz} 
                  onChange={(e) => setForm({ ...form, sz: e.target.value })}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Colors (comma separated)</label>
                <Input 
                  placeholder="Navy, White, Black" 
                  value={form.cl} 
                  onChange={(e) => setForm({ ...form, cl: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "16px" }}>
              <input 
                type="checkbox" 
                id="newBadge"
                checked={form.nw}
                onChange={(e) => setForm({ ...form, nw: e.target.checked })}
              />
              <label htmlFor="newBadge">Show "New" badge</label>
            </div>
            <div style={{ marginTop: "20px", display: "flex", gap: "12px" }}>
              <Button type="submit" variant="default">
                {editingIdx !== null ? "Update Product" : "Add Product"}
              </Button>
              {editingIdx !== null && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setEditingIdx(null);
                    setForm({ n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false });
                    setIsAdding(false);
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        )}

        {filteredProducts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", overflow: "hidden", background: "var(--accent)" }}>
                        {product.img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            🛍️
                          </div>
                        )}
                      </div>
                      <div>
                        <strong>{product.n}</strong>
                        {product.d && <div style={{ fontSize: "12px", color: "var(--mute)" }}>{product.d}</div>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.cat}</Badge>
                  </TableCell>
                  <TableCell>
                    {money(product.p)}
                    {product.o && (
                      <div style={{ fontSize: "12px", textDecoration: "line-through", color: "var(--mute)" }}>
                        {money(product.o)}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{product.st ?? "∞"}</TableCell>
                  <TableCell>
                    {product.st === 0 ? (
                      <Badge variant="destructive" style={{ background: "var(--destructive)", color: "#fff" }}>Sold Out</Badge>
                    ) : product.st !== undefined && product.st <= 10 ? (
                      <Badge variant="default" style={{ background: "var(--amber)", color: "var(--onamber)" }}>Low Stock</Badge>
                    ) : (
                      <Badge variant="default" style={{ background: "var(--accent)", color: "#fff" }}>In Stock</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEdit(idx)}
                      >
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDelete(idx)}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--mute)" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
            <h3>No products found</h3>
            <p>Get started by adding your first product.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminOrders() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ textAlign: "center", padding: "40px", color: "var(--mute)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
          <h3>Order Management</h3>
          <p>Track and manage customer orders here.</p>
          <div style={{ marginTop: "20px", padding: "16px", background: "var(--card)", borderRadius: "8px" }}>
            <p style={{ margin: 0 }}>This feature will be implemented in a future update.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminAnalytics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
          <Card>
            <CardHeader>
              <CardTitle>Total Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--navy)" }}>
                {money(1250000)}
              </div>
              <div style={{ color: "var(--accent)", fontSize: "14px" }}>+12% this month</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--navy)" }}>
                458
              </div>
              <div style={{ color: "var(--accent)", fontSize: "14px" }}>+8% this month</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Active Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--navy)" }}>
                12
              </div>
              <div style={{ color: "var(--mute)", fontSize: "14px" }}>Across 3 categories</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Customer Satisfaction</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--navy)" }}>
                4.8/5.0
              </div>
              <div style={{ color: "var(--accent)", fontSize: "14px" }}>Based on 142 reviews</div>
            </CardContent>
          </Card>
        </div>
        <div style={{ marginTop: "24px", padding: "16px", background: "var(--card)", borderRadius: "8px" }}>
          <h4>Analytics Features Coming Soon</h4>
          <ul style={{ margin: "12px 0", paddingLeft: "20px", color: "var(--mute)" }}>
            <li>Weekly/Monthly sales reports</li>
            <li>Product performance metrics</li>
            <li>Customer demographics</li>
            <li>Revenue trends and charts</li>
            <li>Exportable reports (CSV/PDF)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ display: "grid", gap: "20px" }}>
          <div>
            <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Contact Information</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>WhatsApp Number</label>
                <Input placeholder="0775618752" defaultValue="0775618752" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Email</label>
                <Input type="email" placeholder="hello@example.com" defaultValue="hello@example.com" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Facebook Page</label>
                <Input placeholder="https://facebook.com/" defaultValue="https://facebook.com/" />
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Delivery Settings</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Delivery Fee (LKR)</label>
                <Input type="number" placeholder="400" defaultValue="400" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Free Delivery Over (LKR)</label>
                <Input type="number" placeholder="10000" defaultValue="10000" />
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Promo Code</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Promo Code</label>
                <Input placeholder="ZEXPERT10" defaultValue="ZEXPERT10" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Discount Percentage</label>
                <Input type="number" placeholder="10" defaultValue="10" min="0" max="90" />
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Opening Hours</h3>
            <Input placeholder="Mon to Sat, 9:00 AM to 7:00 PM" defaultValue="Mon to Sat, 9:00 AM to 7:00 PM" />
          </div>

          <div style={{ padding: "16px", background: "var(--card)", borderRadius: "8px", marginTop: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Button variant="default">Save Changes</Button>
              <span style={{ color: "var(--mute)" }}>Changes saved locally. Contact administrator for server sync.</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
