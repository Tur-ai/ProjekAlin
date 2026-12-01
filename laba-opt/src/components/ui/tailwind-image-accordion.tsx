"use client";

import Image from "next/image";

interface ImageAccordionItem {
  name: string;
  photo: string;
  imagePosition: string;
  role: string;
}

interface TailwindImageAccordionProps<T extends ImageAccordionItem> {
  items: T[];
  onItemActivate: (item: T) => void;
}

export default function TailwindImageAccordion<T extends ImageAccordionItem>({
  items,
  onItemActivate,
}: TailwindImageAccordionProps<T>) {
  return (
    <div className="gd-image-accordion" role="group" aria-label="Foto tim pengembang">
      {items.map((item) => (
        <button
          key={item.name}
          type="button"
          className="gd-image-accordion-card"
          onClick={() => onItemActivate(item)}
          aria-label={`Lihat profil ${item.name}`}
        >
          <Image
            className="gd-image-accordion-photo"
            src={item.photo}
            alt=""
            fill
            sizes="(max-width: 600px) 100vw, 33vw"
            style={{ objectPosition: item.imagePosition }}
          />
          <span className="gd-image-accordion-label">
            <strong>{item.name}</strong>
            <span>{item.role}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
