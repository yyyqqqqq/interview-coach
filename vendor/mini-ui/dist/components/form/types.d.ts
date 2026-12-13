export type FormRule = {
    required?: boolean;
    message: string;
    /** 自定义校验函数，返回 true 表示通过 */
    validator?: (value: any) => boolean;
};
export type FormRules = Record<string, FormRule[]>;
export type FormProps = {
    model: Record<string, any>;
    rules?: FormRules;
    labelWidth?: string;
};
export type FormItemProps = {
    label?: string;
    prop?: string;
};
