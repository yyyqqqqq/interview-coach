export type SelectOption = {
    label: string;
    value: string | number;
    disabled?: boolean;
};
export type SelectProps = {
    /** 选项列表 */
    options: SelectOption[];
    /** 没选中时的占位文字 */
    placeholder?: string;
    /** 是否禁用整个选择器 */
    disabled?: boolean;
};
