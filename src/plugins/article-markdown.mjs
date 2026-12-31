import { s } from "hastscript";
import { visit } from "unist-util-visit";

const callouts = new Map([
	["note", ["Note", "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5M12 8h.01"]],
	["tip", ["Tip", "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6l-2-2m2 2 2-2"]],
	["important", ["Important", "M2 19 9 6h6l7 13H2ZM7 10l3 2 2-2 2 2 3-2M12 2v1"]],
	["warning", ["Warning", "M12 3 2 20h20L12 3ZM12 9v5M12 17h.01"]],
	["caution", ["Caution", "M8 2h8l6 6v8l-6 6H8l-6-6V8ZM9 9l6 6m0-6-6 6"]],
]);

function decorateCallout(block, [title, path]) {
	const [first, ...rest] = block.children;
	const custom = first?.data?.directiveLabel;
	const icon = s("svg", { viewBox: "0 0 24 24", ariaHidden: "true" }, [s("path", { d: path })]);
	const heading = {
		type: "paragraph",
		data: { hName: "div", hProperties: { className: ["callout-title"] } },
		children: [
			{
				type: "icon",
				data: { hName: icon.tagName, hProperties: icon.properties, hChildren: icon.children },
			},
			...(custom
				? first.children
				: [
						{
							type: "calloutLabel",
							data: {
								hName: "span",
								hProperties: { dataI18n: `callout.${block.name}` },
								hChildren: [{ type: "text", value: title }],
							},
						},
					]),
		],
	};
	block.data = {
		hName: "aside",
		hProperties: { className: ["callout"], role: "note", dataKind: block.name },
	};
	block.children = [heading, ...(custom ? rest : block.children)];
}

function repositoryLink(node) {
	const repo = node.attributes?.repo ?? "";
	if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
		node.data = { hName: "span" };
		node.children = [{ type: "text", value: repo }];
		return;
	}
	node.data = {
		hName: "a",
		hProperties: { href: `https://github.com/${repo}`, className: ["card-github"] },
	};
	node.children = [
		{ type: "strong", children: [{ type: "text", value: repo }] },
		{ type: "text", value: "GitHub ↗", data: { hName: "span" } },
	];
}

export function articleMarkdown() {
	return (tree) => {
		visit(tree, ["containerDirective", "leafDirective"], (node) => {
			if (node.type === "leafDirective") {
				if (node.name === "github") repositoryLink(node);
				return;
			}
			const style = callouts.get(node.name);
			if (style) decorateCallout(node, style);
		});
	};
}
