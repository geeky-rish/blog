import { visit } from 'unist-util-visit';

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

/**
 * Wraps standalone Markdown images that include a title attribute into semantic
 * <figure> elements with <figcaption>, keeping reading layout and accessibility
 * consistent across Markdown and MDX articles.
 */
export function rehypeFigureCaptions() {
  return (tree: HastNode) => {
    visit(
      tree,
      'element',
      (node: HastNode, index: number | undefined, parent: HastNode | undefined) => {
        if (
          !parent ||
          index === undefined ||
          node.tagName !== 'p' ||
          !node.children ||
          node.children.length !== 1
        ) {
          return;
        }

        const child = node.children[0];
        if (!child || child.type !== 'element' || child.tagName !== 'img') {
          return;
        }

        const props = child.properties ?? {};
        const title = typeof props.title === 'string' ? props.title.trim() : '';
        const loading = typeof props.loading === 'string' ? props.loading : 'lazy';
        const decoding = typeof props.decoding === 'string' ? props.decoding : 'async';

        const imgNode: HastNode = {
          ...child,
          properties: {
            ...props,
            loading,
            decoding,
            title: undefined,
          },
        };

        const children: HastNode[] = [imgNode];
        if (title.length > 0) {
          children.push({
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{ type: 'text', value: title }],
          });
        }

        parent.children![index] = {
          type: 'element',
          tagName: 'figure',
          properties: { className: ['article-figure'] },
          children,
        };
      },
    );
  };
}
