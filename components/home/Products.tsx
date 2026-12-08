import { products } from "@/lib/content";
import { HorizontalGallery } from "../anim/HorizontalGallery";
import { ProjectArt } from "../ProjectArt";
import { TLink } from "../PageTransition";
import { Arrow } from "../ui/Arrow";
import { Reveal } from "../anim/Reveal";
import { Button } from "../ui/Button";

export function ProductsSection() {
  return (
    <section aria-labelledby="products-title" id="products">
      <HorizontalGallery
        head={
          <div className="wrap split split--head" style={{ marginBottom: 0 }}>
            <Reveal as="h2" id="products-title" className="serif-lg">Our <em>ecosystem</em></Reveal>
            <div className="split-body">
              <p>Alongside client work, we build and run our own platforms — commerce, education, AI automation and business systems.</p>
              <div style={{ marginTop: "1.5rem" }}><Button href="/products" variant="ghost">All products</Button></div>
            </div>
          </div>
        }
      >
        {products.map((p) => {
          const info = (
            <>
              <div className="prod-top">
                <h3 className="pcard-title">{p.name} <Arrow /></h3>
                {p.status && <span className="mono status">{p.status}</span>}
              </div>
              <p>{p.description}</p>
            </>
          );
          if (!p.cover || !p.shots?.length) {
            return (
              <TLink key={p.slug} href={`/products/${p.slug}`} label={p.name} className="prod pcard" data-cursor="Explore">
                <div className="media"><div className="media-inner" style={{ inset: 0 }}><div className="zoom"><ProjectArt art={p.art} sub={p.tagline} /></div></div></div>
                {info}
              </TLink>
            );
          }
          return (
            <div key={p.slug} className="prod pcard">
              <button type="button" className="pcard-media" data-zoom-set={JSON.stringify(p.shots)} data-cursor="Preview" aria-label={`Preview ${p.name} images`}>
                <div className="media"><div className="media-inner" style={{ inset: 0 }}><div className="zoom">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="cover-shot" src={p.cover} alt="" loading="lazy" />
                </div></div></div>
                <span className="pcard-count" aria-hidden="true">{p.shots.length > 1 ? `${p.shots.length} images` : "Preview"}</span>
              </button>
              <TLink href={`/products/${p.slug}`} label={p.name} className="pcard-link prod-link" data-cursor="Explore">{info}</TLink>
            </div>
          );
        })}
      </HorizontalGallery>
    </section>
  );
}
