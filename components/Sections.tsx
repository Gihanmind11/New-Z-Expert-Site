"use client";

import { useState } from "react";
import { BUNDLES } from "@/lib/data";
import { BrandCopy, BrandMark, PlainMark } from "@/lib/icons";
import { burst, money } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "./StoreProvider";

/* ---------------- Collections ---------------- */

const TILES = [
  ["men", "Men", "T-shirts, polos, chinos and shirts"],
  ["women", "Women", "Blouses, dresses and trousers"],
  ["kids", "Kids", "Soft, tough everyday wear"],
] as const;

export function Collections() {
  const { setCur } = useStore();
  const go = (e: React.MouseEvent, f: string) => {
    e.preventDefault();
    setCur(f);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <section id="collections" style={{ paddingBottom: 0 }}>
      <div className="wrap">
        <p className="sec-index"><b>01</b> Collections</p>
        <h2>Shop by collection</h2>
        <p className="lead">Find your fit in three clear categories.</p>
        <div className="tiles">
          {TILES.map(([f, title, sub], i) => (
            <a key={f} className="tile" href="#shop" data-f={f} onClick={e => go(e, f)}>
              <PlainMark />
              <span className="tile-index">0{i + 1}</span>
              <h3>{title}</h3>
              <span>{sub}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Bundles ---------------- */

export function Bundles() {
  const { addLine, setDrawerOpen, showToast } = useStore();
  return (
    <section id="bundles" style={{ paddingTop: 24 }}>
      <div className="wrap">
        <p className="sec-index"><b>03</b> Outfit sets</p>
        <h2>Curated outfit sets</h2>
        <p className="lead">Save more when you bundle complete everyday looks—ready to add to your cart in one tap.</p>
        <div className="bundles">
          {BUNDLES.map(b => (
            <article className="bcard" key={b.title}>
              <Badge className="bsave">{b.save}</Badge>
              <div>
                <small style={{ color: "var(--mute)", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase" }}>{b.tag}</small>
                <h3>{b.title}</h3>
                <p>{b.blurb}</p>
                <ul className="bitems">
                  {b.items.map(it => <li key={it}>{it}</li>)}
                </ul>
              </div>
              <div className="bfoot">
                <div className="bprice"><b>{money(b.price)}</b><s>{money(b.was)}</s></div>
                <Button
                  type="button" variant="default" className="btn add-bundle"
                  onClick={e => {
                    b.lines.forEach(l => addLine({ ...l }));
                    const r = e.currentTarget.getBoundingClientRect();
                    burst(r.left + r.width / 2, r.top + r.height / 2, 26);
                    showToast("Outfit bundle added to cart!");
                    setDrawerOpen(true);
                  }}
                >
                  Add Set
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Why + About ---------------- */

export function WhyAbout() {
  return (
    <>
      <section className="why" id="why">
        <div className="wrap">
          <p className="sec-index"><b>05</b> Why Z-Expert</p>
          <h2>Why customers choose Z-Expert</h2>
          <p className="lead">Simple promises we keep with every order.</p>
          <div className="cols">
            <div><h3>Quality fabric</h3><p>Soft, breathable cotton and blends that keep their shape after many washes.</p></div>
            <div><h3>Honest prices</h3><p>Fair pricing with no hidden charges. What you see is what you pay.</p></div>
            <div><h3>Easy exchange</h3><p>Wrong size? Message us within 7 days and we will swap it.</p></div>
            <div><h3>Fast delivery</h3><p>We dispatch quickly and deliver island-wide, with cash on delivery available.</p></div>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="wrap about">
          <div>
            <h2>About Z-Expert Clothing</h2>
            <p className="lead" style={{ marginBottom: 14 }}>
              Z-Expert started with one idea: everyday clothing should look good and last. We design simple, modern pieces and test them for comfort and durability before they reach you.
            </p>
            <p className="lead" style={{ margin: 0 }}>Our promise is in our name. Much better, forever.</p>
          </div>
          <div className="box">Simple designs. Strong stitching. Clothes you will reach for again and again.</div>
        </div>
      </section>
    </>
  );
}

/* ---------------- Wholesale ---------------- */

export function Wholesale() {
  const { waLink } = useStore();
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [cat, setCat] = useState("Men");
  const [details, setDetails] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(
      waLink(`Hi Z-Expert, I would like a bulk quote.\nName: ${name}\nQuantity: ${qty}\nCategory: ${cat}\nDetails: ${details}`),
      "_blank"
    );
  };

  return (
    <section id="wholesale">
      <div className="wrap bulk">
        <div>
          <p className="sec-index"><b>06</b> Bulk orders</p>
          <h2>Wholesale and bulk orders</h2>
          <p className="lead">Buying for a shop, school, team or event? Get tiered prices and a quote within one working day.</p>
          <div className="tiers">
            <div><b>10+ pieces</b><span>5% off</span></div>
            <div><b>50+ pieces</b><span>10% off</span></div>
            <div><b>100+ pieces</b><span>15% off</span></div>
          </div>
          <p className="lead" style={{ margin: "18px 0 0" }}>Custom logo printing and private label available on request.</p>
        </div>
        <form id="rfq" onSubmit={submit}>
          <Label htmlFor="rn" className="sr-only">Name or company</Label>
          <Input id="rn" placeholder="Name or company" required value={name} onChange={e => setName(e.target.value)} />
          <Label htmlFor="rq" className="sr-only">Quantity</Label>
          <Input id="rq" type="number" min="10" placeholder="Quantity (minimum 10)" required value={qty} onChange={e => setQty(e.target.value)} />
          <Label htmlFor="rc" className="sr-only">Category</Label>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger id="rc" className="bulk-select" aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Men">Men</SelectItem>
              <SelectItem value="Women">Women</SelectItem>
              <SelectItem value="Kids">Kids</SelectItem>
              <SelectItem value="Mixed">Mixed</SelectItem>
            </SelectContent>
          </Select>
          <Label htmlFor="rd" className="sr-only">Details</Label>
          <Textarea id="rd" rows={3} placeholder="Sizes, colours, logo or deadline" value={details} onChange={e => setDetails(e.target.value)} />
          <Button variant="default" className="btn solid" type="submit">Request a quote</Button>
        </form>
      </div>
    </section>
  );
}

/* ---------------- Reviews ---------------- */

const QUOTES = [
  ["The fabric feels great and the fit is exactly as shown. I have already ordered a second shirt.", "Kasun P.", "Colombo"],
  ["Fast delivery and easy to order on WhatsApp. The dress looks even better in person.", "Dilini R.", "Galle"],
  ["My son wears the joggers every day and they still look new after many washes.", "Nuwan S.", "Ratnapura"],
] as const;

export function Reviews() {
  return (
    <section className="why" id="reviews">
      <div className="wrap">
        <p className="sec-index"><b>07</b> Customer words</p>
        <h2>What customers say</h2>
        <p className="lead">Sample reviews. Replace them with real feedback from your customers.</p>
        <div className="quotes">
          {QUOTES.map(([text, name, place]) => (
            <div className="q" key={name}>
              <div className="st" aria-label="5 stars">★★★★★</div>
              <p>{text}</p>
              <b>{name}</b>
              <small>{place}</small>
            </div>
          ))}
        </div>
        <div className="trust-strip">
          <div className="tbadge"><b>12,500+</b><span>Garments delivered island-wide</span></div>
          <div className="tbadge"><b>99.2%</b><span>On-time COD dispatch rate</span></div>
          <div className="tbadge"><b>100%</b><span>Pre-shrunk combed fabrics</span></div>
          <div className="tbadge"><b>24/7</b><span>Direct WhatsApp support</span></div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

const FAQS = [
  ["How do I place an order?", "Tap Order on any product or use the form below. WhatsApp opens with your message ready. Send it and we will confirm the total and delivery time."],
  ["How long does delivery take?", "Most orders arrive within 2 to 5 working days across Sri Lanka. We will confirm the exact time when we reply."],
  ["Can I pay on delivery?", "Yes. Cash on delivery is available island-wide."],
  ["What if the size does not fit?", "Message us within 7 days and we will exchange it for another size, as long as the item is unworn and unwashed."],
  ["Do you offer bulk or team orders?", "Yes. Contact us with your quantity and design for a custom price."],
] as const;

export function Faq() {
  return (
    <section id="faq">
      <div className="wrap faq">
        <p className="sec-index"><b>10</b> Questions</p>
        <h2>Questions, answered</h2>
        <p className="lead">Everything you need to know before you order.</p>
        <Accordion type="single" collapsible>
          {FAQS.map(([q, a], i) => (
            <AccordionItem key={q} value={"faq-" + i} className="faq-item">
              <AccordionTrigger className="faq-trigger [&>svg]:text-primary">
                <span>{q}</span>
              </AccordionTrigger>
              <AccordionContent className="faq-content">
                <p>{a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ---------------- Contact ---------------- */

export function Contact() {
  const { cfg, waLink, showToast } = useStore();
  const [name, setName] = useState("");
  const [cat, setCat] = useState("Men");
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(waLink(`Hi Z-Expert, I'm ${name} (${cat}). ${msg}`), "_blank");
    setNote("Opening WhatsApp with your message.");
    showToast("Opening WhatsApp…");
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <p className="sec-index"><b>11</b> Get in touch</p>
        <h2>Order or ask us anything</h2>
        <p className="lead">Send your order details and we will reply with total price and delivery time.</p>
        <div className="cgrid">
          <div className="links">
            <a href={`https://wa.me/${cfg.phone}`} target="_blank" rel="noopener">WhatsApp<span>+{cfg.phone}</span></a>
            <a href={cfg.facebook} target="_blank" rel="noopener">Facebook page<span>Z-Expert Clothing</span></a>
            <a href={`mailto:${cfg.email}`}>Email<span>{cfg.email}</span></a>
            <div className="hh">Opening hours<span id="hrs">{cfg.hours}</span></div>
          </div>
          <form id="f" onSubmit={submit}>
            <Label htmlFor="n" className="sr-only">Your name</Label>
            <Input id="n" placeholder="Your name" required value={name} onChange={e => setName(e.target.value)} />
            <Label htmlFor="c" className="sr-only">Category</Label>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger id="c" className="contact-select" aria-label="Category"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Men">Men</SelectItem>
                <SelectItem value="Women">Women</SelectItem>
                <SelectItem value="Kids">Kids</SelectItem>
              </SelectContent>
            </Select>
            <Label htmlFor="m" className="sr-only">Order details</Label>
            <Textarea id="m" rows={4} placeholder="What would you like? Include size, colour and delivery town." required value={msg} onChange={e => setMsg(e.target.value)} />
            <Button variant="default" className="btn solid" type="submit">Send on WhatsApp</Button>
            <div id="note" role="status">{note}</div>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */

export function Footer() {
  const { cfg, share } = useStore();
  return (
    <footer>
      <div className="footer-giant" aria-hidden="true">Much better, forever.</div>
      <div className="wrap fcols">
        <div>
          <div className="brand" style={{ color: "#fff" }}>
            <BrandMark />
            <BrandCopy />
          </div>
          <p>Quality everyday clothing for men, women and kids. Much better, forever.</p>
        </div>
        <div><b>Shop</b><a href="#shop">All products</a><a href="#collections">Collections</a><a href="#reviews">Reviews</a></div>
        <div><b>Support</b><a href="#faq">FAQ</a><a href="#contact">Contact</a><a href="#about">About us</a></div>
        <div>
          <b>Follow</b>
          <a href={cfg.facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={`https://wa.me/${cfg.phone}`} target="_blank" rel="noopener">WhatsApp</a>
          <a href={`mailto:${cfg.email}`}>Email</a>
          <a
            href="#" id="shf"
            onClick={e => { e.preventDefault(); share("Z-Expert Clothing", "Much Better Forever. Check out Z-Expert Clothing."); }}
          >
            Share this page
          </a>
        </div>
      </div>
      <div className="wrap copy">
        <span>&copy; 2026 Z-Expert Clothing. All rights reserved.</span>
        <span>Much Better Forever</span>
      </div>
    </footer>
  );
}
