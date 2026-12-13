export interface ButtonProps {
    /** 按钮类型 */
    type?: 'default' | 'primary' | 'danger' | 'text';
    /** 按钮大小 */
    size?: 'small' | 'medium' | 'large';
    /** 按钮是否禁用 */
    disabled?: boolean;
    /** 按钮是否加载中 */
    loading?: boolean;
}
