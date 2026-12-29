import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog, pictures } from '../../core/catalog';
import { ARTICLES } from '../../core/data/journal';
import { THEME } from '../../core/theme.config';
import { Reveal } from '../../shared/controls';
import { Look } from '../../shared/look';
import { ProductCard } from '../../shared/product-card';

@Component({
  selector: 'an-editorial',
  imports: [DatePipe, Look, ProductCard, Reveal, RouterLink],
  templateUrl: './editorial.html',
  styleUrl: './editorial.scss',
})
export class Editorial {
  private readonly catalog = inject(Catalog);
  protected readonly season = THEME.season;
  protected readonly cast = ['belted-wrap-coat', 'wool-blend-coat', 'camel-wool-jacket'];
  protected readonly castColour: Record<string, string> = {
    'belted-wrap-coat': 'oat',
    'wool-blend-coat': 'lingon',
    'camel-wool-jacket': 'camel',
  };
  protected readonly arrivals = this.catalog.query({ sort: 'newest' }).slice(0, 4);
  protected readonly collections = this.catalog.collections.map((c) => ({
    ...c,
    product: this.catalog.find(c.lead)!,
  }));
  protected readonly articles = ARTICLES.slice(0, 3);
  protected readonly fabrics = [
    { name: 'Brushed wool', product: 'wool-blend-coat', colour: 'lingon', q: 'brushed wool' },
    { name: 'Cable knit', product: 'cable-knit-jumper', colour: 'cream', q: 'cable' },
    { name: 'Corduroy', product: 'corduroy-trousers', colour: 'tobacco', q: 'corduroy' },
    { name: 'Bouclé', product: 'belted-wrap-coat', colour: 'moss', q: 'bouclé' },
    { name: 'Satin', product: 'satin-slip-skirt', colour: 'champagne', q: 'satin' },
    { name: 'Leather', product: 'leather-bucket-bag', colour: 'tan', q: 'leather' },
  ].map((f) => ({ ...f, src: pictures.fabric(this.catalog.find(f.product)!, f.colour) }));
}
