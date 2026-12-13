import { Fragment as e, Teleport as t, Transition as n, computed as r, createApp as i, createBlock as a, createCommentVNode as o, createElementBlock as s, createElementVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, mergeModels as p, normalizeClass as m, normalizeStyle as h, onMounted as g, onUnmounted as _, openBlock as v, provide as y, ref as b, renderList as x, renderSlot as S, toDisplayString as C, unref as ee, useModel as w, vModelDynamic as te, vShow as T, watch as E, withCtx as ne, withDirectives as D, withModifiers as O } from "vue";
// src/components/button/Button.vue?vue&type=script&setup=true&lang.ts
var k = ["disabled"], A = {
	key: 0,
	class: "mini-button__spinner"
}, j = /*@__PURE__*/ d({
	name: "MiniButton",
	__name: "Button",
	props: {
		type: {},
		size: {},
		disabled: { type: Boolean },
		loading: { type: Boolean }
	},
	setup(e) {
		let t = e, n = r(() => [
			"mini-button",
			`mini-button--${t.type ?? "default"}`,
			`mini-button--${t.size ?? "medium"}`,
			{
				"is-disabled": t.disabled,
				"is-loading": t.loading
			}
		]);
		return (t, r) => (v(), s("button", {
			class: m(n.value),
			type: "button",
			disabled: e.disabled || e.loading
		}, [e.loading ? (v(), s("span", A)) : o("", !0), S(t.$slots, "default", {}, void 0, !0)], 10, k));
	}
}), M = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, N = /*#__PURE__*/ M(j, [["__scopeId", "data-v-e535468c"]]), P = { class: "mini-input-wrapper" }, F = [
	"type",
	"placeholder",
	"disabled",
	"maxlength"
], I = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniInput",
	__name: "Input",
	props: /*@__PURE__*/ p({
		placeholder: {},
		disabled: { type: Boolean },
		clearable: { type: Boolean },
		maxlength: {},
		type: {}
	}, {
		modelValue: { default: "" },
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = w(e, "modelValue"), n = e, i = r(() => n.clearable && !n.disabled && t.value.length > 0);
		function a() {
			t.value = "";
		}
		return (n, r) => (v(), s("div", P, [D(c("input", {
			"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
			type: e.type ?? "text",
			class: "mini-input",
			placeholder: e.placeholder,
			disabled: e.disabled,
			maxlength: e.maxlength
		}, null, 8, F), [[te, t.value]]), i.value ? (v(), s("button", {
			key: 0,
			class: "mini-input__clear",
			type: "button",
			onClick: a
		}, " × ")) : o("", !0)]));
	}
}), [["__scopeId", "data-v-61ddadc0"]]), L = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniTag",
	__name: "Tag",
	props: {
		type: {},
		size: {},
		closable: { type: Boolean }
	},
	emits: ["close"],
	setup(e) {
		let t = e, n = r(() => [
			"mini-tag",
			`mini-tag--${t.type ?? "default"}`,
			`mini-tag--${t.size ?? "large"}`
		]);
		return (t, r) => (v(), s("span", { class: m(n.value) }, [S(t.$slots, "default", {}, void 0, !0), e.closable ? (v(), s("button", {
			key: 0,
			class: "mini-tag__close",
			type: "button",
			onClick: r[0] ||= (e) => t.$emit("close")
		}, " × ")) : o("", !0)], 2));
	}
}), [["__scopeId", "data-v-bfee9cc8"]]), R = ["disabled"], z = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniSwitch",
	__name: "Switch",
	props: /*@__PURE__*/ p({
		disabled: { type: Boolean },
		size: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ p(["change"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let n = w(e, "modelValue"), r = e, i = t;
		function a() {
			r.disabled || (n.value = !n.value, i("change", n.value));
		}
		return (t, r) => (v(), s("button", {
			class: m(["mini-switch", [{ "is-checked": n.value }, `mini-switch--${e.size ?? "medium"}`]]),
			type: "button",
			disabled: e.disabled,
			onClick: a
		}, [...r[0] ||= [c("span", { class: "mini-switch__dot" }, null, -1)]], 10, R));
	}
}), [["__scopeId", "data-v-d4c957b0"]]), B = { class: "mini-modal__header" }, V = { class: "mini-modal__title" }, H = { class: "mini-modal__body" }, U = {
	key: 0,
	class: "mini-modal__footer"
}, W = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniModal",
	__name: "Modal",
	props: /*@__PURE__*/ p({
		title: { default: "" },
		width: { default: "480px" },
		maskClosable: {
			type: Boolean,
			default: !0
		}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let r = w(e, "modelValue"), i = e;
		function l() {
			r.value = !1;
		}
		function d() {
			i.maskClosable && l();
		}
		function f(e) {
			e.key === "Escape" && r.value && l();
		}
		return E(r, (e) => {
			document.body.style.overflow = e ? "hidden" : "";
		}), g(() => {
			document.addEventListener("keydown", f);
		}), _(() => {
			document.removeEventListener("keydown", f), document.body.style.overflow = "";
		}), (i, f) => (v(), a(t, { to: "body" }, [u(n, { name: "fade" }, {
			default: ne(() => [r.value ? (v(), s("div", {
				key: 0,
				class: "mini-modal__mask",
				onClick: O(d, ["self"])
			}, [c("div", {
				class: "mini-modal",
				style: h({ width: e.width })
			}, [
				c("header", B, [c("span", V, C(e.title), 1), c("button", {
					class: "mini-modal__close",
					type: "button",
					onClick: l
				}, "×")]),
				c("div", H, [S(i.$slots, "default", {}, void 0, !0)]),
				i.$slots.footer ? (v(), s("footer", U, [S(i.$slots, "footer", {}, void 0, !0)])) : o("", !0)
			], 4)])) : o("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-116e0ae0"]]), G = { class: "mini-tabs" }, K = { class: "mini-tabs__nav" }, q = ["disabled", "onClick"], J = { class: "mini-tabs__body" }, re = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniTabs",
	__name: "Tabs",
	props: {
		modelValue: { default: "" },
		modelModifiers: {}
	},
	emits: ["update:modelValue"],
	setup(t) {
		let n = w(t, "modelValue"), r = b([]);
		function i(e) {
			r.value.some((t) => t.name === e.name) || (r.value.push(e), n.value ||= e.name);
		}
		function a(e) {
			let t = r.value.findIndex((t) => t.name === e);
			t > -1 && r.value.splice(t, 1);
		}
		return y("tabs", {
			active: n,
			addPane: i,
			removePane: a
		}), (t, i) => (v(), s("div", G, [c("div", K, [(v(!0), s(e, null, x(r.value, (e) => (v(), s("button", {
			key: e.name,
			class: m(["mini-tabs__tab", { "is-active": n.value === e.name }]),
			disabled: e.disabled,
			type: "button",
			onClick: (t) => n.value = e.name
		}, C(e.label), 11, q))), 128))]), c("div", J, [S(t.$slots, "default", {}, void 0, !0)])]));
	}
}), [["__scopeId", "data-v-6951049c"]]), Y = { class: "mini-tab-pane" }, X = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniTabPane",
	__name: "TabPane",
	props: {
		name: {},
		label: {},
		disabled: { type: Boolean }
	},
	setup(e) {
		let t = e, n = f("tabs");
		g(() => {
			n?.addPane({
				name: t.name,
				label: t.label,
				disabled: t.disabled
			});
		}), _(() => {
			n?.removePane(t.name);
		});
		let i = r(() => n?.active.value === t.name);
		return (e, t) => D((v(), s("div", Y, [S(e.$slots, "default", {}, void 0, !0)], 512)), [[T, i.value]]);
	}
}), [["__scopeId", "data-v-ff3b7ba0"]]), ie = { class: "mini-toast__icon" }, ae = { class: "mini-toast__text" }, Z = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniToast",
	__name: "Toast",
	props: {
		message: {},
		type: {},
		duration: {}
	},
	setup(e) {
		let t = e, n = r(() => ["mini-toast", `mini-toast--${t.type ?? "info"}`]), i = {
			success: "✓",
			error: "✕",
			warning: "!",
			info: "i"
		}, a = r(() => i[t.type ?? "info"]);
		return (t, r) => (v(), s("div", { class: m(n.value) }, [c("span", ie, C(a.value), 1), c("span", ae, C(e.message), 1)], 2));
	}
}), [["__scopeId", "data-v-b8a061df"]]);
// src/components/toast/createToast.ts
function Q(e) {
	let t = document.createElement("div");
	document.body.appendChild(t);
	let n = i(Z, e);
	n.mount(t);
	let r = e.duration ?? 2e3;
	function a() {
		n.unmount(), t.remove();
	}
	return r > 0 && setTimeout(a, r), a;
}
// src/components/toast/index.ts
var oe = {
	success: (e, t) => Q({
		type: "success",
		message: e,
		duration: t
	}),
	error: (e, t) => Q({
		type: "error",
		message: e,
		duration: t
	}),
	warning: (e, t) => Q({
		type: "warning",
		message: e,
		duration: t
	}),
	info: (e, t) => Q({
		type: "info",
		message: e,
		duration: t
	})
}, se = ["disabled"], ce = { class: "mini-select__dropdown" }, le = ["onClick"], ue = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniSelect",
	__name: "Select",
	props: /*@__PURE__*/ p({
		options: {},
		placeholder: {},
		disabled: { type: Boolean }
	}, {
		modelValue: {},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(t) {
		let n = t, i = w(t, "modelValue"), a = b(!1), o = b(), l = r(() => n.options.find((e) => e.value === i.value));
		function u(e) {
			e.disabled || (i.value = e.value, a.value = !1);
		}
		function d(e) {
			a.value && (o.value?.contains(e.target) || (a.value = !1));
		}
		return g(() => {
			document.addEventListener("click", d);
		}), _(() => {
			document.removeEventListener("click", d);
		}), (n, r) => (v(), s("div", {
			class: "mini-select",
			ref_key: "wrapper",
			ref: o
		}, [c("button", {
			class: "mini-select__trigger",
			type: "button",
			disabled: t.disabled,
			onClick: r[0] ||= (e) => a.value = !a.value
		}, [c("span", { class: m({ "is-placeholder": !l.value }) }, C(l.value?.label ?? t.placeholder ?? "请选择"), 3), c("span", { class: m(["mini-select__arrow", { "is-open": a.value }]) }, "▾", 2)], 8, se), D(c("ul", ce, [(v(!0), s(e, null, x(t.options, (e) => (v(), s("li", {
			key: e.value,
			class: m(["mini-select__option", {
				"is-selected": e.value === i.value,
				"is-disabled": e.disabled
			}]),
			onClick: (t) => u(e)
		}, C(e.label), 11, le))), 128))], 512), [[T, a.value]])], 512));
	}
}), [["__scopeId", "data-v-2447575c"]]), de = { class: "mini-table__wrapper" }, fe = { class: "mini-table" }, pe = ["onClick"], $ = {
	key: 0,
	class: "mini-table__arrow"
}, me = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniTable",
	__name: "Table",
	props: {
		columns: {},
		data: {}
	},
	setup(t) {
		let n = t, i = b(""), a = b("asc");
		function u(e) {
			i.value === e ? a.value = a.value === "asc" ? "desc" : "asc" : (i.value = e, a.value = "asc");
		}
		let d = r(() => {
			if (!i.value) return n.data;
			let e = i.value, t = a.value === "asc" ? 1 : -1;
			return [...n.data].sort((n, r) => {
				let i = n[e], a = r[e];
				return typeof i == "string" && typeof a == "string" ? i.localeCompare(a, "zh-CN") * t : i === a ? 0 : i > a ? t : -t;
			});
		});
		return (n, r) => (v(), s("div", de, [c("table", fe, [c("thead", null, [c("tr", null, [(v(!0), s(e, null, x(t.columns, (e) => (v(), s("th", {
			key: e.key,
			style: h({
				width: e.width,
				textAlign: e.align ?? "left"
			}),
			class: m({
				"is-sortable": e.sortable,
				"is-sorted": i.value === e.key
			}),
			onClick: (t) => e.sortable && u(e.key)
		}, [l(C(e.title) + " ", 1), e.sortable ? (v(), s("span", $, C(i.value === e.key ? a.value === "asc" ? "↑" : "↓" : "↕"), 1)) : o("", !0)], 14, pe))), 128))])]), c("tbody", null, [(v(!0), s(e, null, x(d.value, (r, i) => (v(), s("tr", { key: i }, [(v(!0), s(e, null, x(t.columns, (t) => (v(), s("td", {
			key: t.key,
			style: h({ textAlign: t.align ?? "left" })
		}, [n.$slots[t.slot] ? S(n.$slots, t.slot, { row: r }, void 0, !0, 0) : (v(), s(e, { key: 1 }, [l(C(r[t.key]), 1)], 64))], 4))), 128))]))), 128))])])]));
	}
}), [["__scopeId", "data-v-b1bae08d"]]), he = /*#__PURE__*/ M(/* @__PURE__ */ d({
	name: "MiniForm",
	__name: "Form",
	props: {
		model: {},
		rules: {},
		labelWidth: {}
	},
	setup(e, { expose: t }) {
		let n = e, r = [];
		function i(e) {
			r.push(e);
		}
		y("form", {
			model: n.model,
			rules: n.rules,
			labelWidth: n.labelWidth,
			addField: i
		});
		async function a() {
			return (await Promise.all(r.map((e) => e.validate()))).every(Boolean);
		}
		return t({ validate: a }), (e, t) => (v(), s("form", {
			class: "mini-form",
			onSubmit: t[0] ||= O(() => {}, ["prevent"])
		}, [S(e.$slots, "default", {}, void 0, !0)], 32));
	}
}), [["__scopeId", "data-v-3544fbcd"]]), ge = { class: "mini-form-item" }, _e = { class: "mini-form-item__control" }, ve = {
	key: 0,
	class: "mini-form-item__error"
}, ye = /*#__PURE__*/ M(/* @__PURE__ */ d({
	__name: "FormItem",
	props: {
		label: {},
		prop: {}
	},
	setup(e) {
		let t = e, n = f("form"), r = b("");
		function i(e) {
			return e === "" || e == null;
		}
		function a() {
			if (!t.prop) return !0;
			let e = n?.rules?.[t.prop];
			if (!e || e.length === 0) return !0;
			let a = n?.model[t.prop];
			for (let t of e) if (t.required && i(a) || t.validator && !t.validator(a)) return r.value = t.message, !1;
			return r.value = "", !0;
		}
		function l() {
			r.value = "";
		}
		return g(() => {
			n?.addField({
				prop: t.prop ?? "",
				validate: a,
				clearValidate: l
			});
		}), (t, i) => (v(), s("div", ge, [c("label", {
			class: "mini-form-item__label",
			style: h({ width: ee(n)?.labelWidth })
		}, C(e.label), 5), c("div", _e, [S(t.$slots, "default", {}, void 0, !0), r.value ? (v(), s("p", ve, C(r.value), 1)) : o("", !0)])]));
	}
}), [["__scopeId", "data-v-39a08480"]]);
export { N as Button, he as Form, ye as FormItem, I as Input, W as Modal, ue as Select, z as Switch, X as TabPane, me as Table, re as Tabs, L as Tag, Z as Toast, Q as createToast, oe as toast };
