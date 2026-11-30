"use client";

import Link from "next/link";
import { useState } from "react";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/cart/CartContext";
import QuickView from "@/components/product/QuickView";
import CintaOferta from "@/components/promo/CintaOferta";
import { etiquetaOferta } from "@/lib/oferta";

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [quickView, setQuickView] = useState(false);

  return (
    <div className="group">
      <div className="relative aspect-[3/4] placeholder-box rounded-3xl overflow-hidden">
        <Link href={`/producto/${product.slug}`} className="block w-full h-full">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 text-center">
              <span className="font-script text-2xl text-accent/70">
                {product.name}
              </span>
            </div>
          )}
        </Link>
        {etiquetaOferta(product) ? (
          // Con una regla vigente, la cinta dice el % de verdad (o
          // "Special price" si es un precio final).
          <CintaOferta
            etiqueta={etiquetaOferta(product)!}
            lema={product.lemaCampana}
            color={product.colorCampana}
          />
        ) : (
          product.onSale && (
            <span className="absolute top-3 left-3 bg-accent text-white text-xs px-2 py-1 rounded-full">
              Sale
            </span>
          )
        )}
        <button
          onClick={() => setQuickView(true)}
          className="absolute bottom-0 left-0 right-0 bg-background/95 text-foreground text-xs uppercase tracking-wide py-2.5 translate-y-full group-hover:translate-y-0 transition duration-300 hover:text-accent"
        >
          Vista rápida
        </button>
      </div>

      {quickView && (
        <QuickView product={product} onClose={() => setQuickView(false)} />
      )}

      <div className="mt-3">
        <Link href={`/producto/${product.slug}`}>
          <h3 className="text-sm font-medium leading-snug text-k-gris-texto hover:text-k-fucsia transition">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mt-1">
          <span
            className={
              product.oldPrice ? "text-sm font-semibold text-k-fucsia" : "text-sm"
            }
          >
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-xs text-muted line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>
        <button
          onClick={() => {
            // Sin talla no hay pedido: el pedido no sabría qué entregar
            // ni de qué talla apartar la unidad. Si la prenda tiene una
            // sola talla, va esa; si tiene varias, se abre la vista
            // rápida para elegirla.
            const tallas = product.variants ?? [];
            if (tallas.length === 1) add(product, tallas[0].size);
            else if (tallas.length === 0) add(product);
            else setQuickView(true);
          }}
          className="mt-3 w-full bg-k-fucsia text-white text-xs font-bold uppercase tracking-wide py-2.5 rounded-full hover:bg-k-fucsia-dark transition"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}
