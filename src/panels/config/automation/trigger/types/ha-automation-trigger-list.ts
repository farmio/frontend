import { css, html, LitElement, nothing } from "lit";
import { customElement, property, query } from "lit/decorators";
import { ensureArray } from "../../../../../common/array/ensure-array";
import { fireEvent } from "../../../../../common/dom/fire_event";
import "../../../../../components/ha-form/ha-form";
import type { SchemaUnion } from "../../../../../components/ha-form/types";
import type { TriggerList } from "../../../../../data/automation";
import type { HomeAssistant } from "../../../../../types";
import "../ha-automation-trigger";
import type HaAutomationTrigger from "../ha-automation-trigger";
import type { TriggerElement } from "../ha-automation-trigger-row";
import { handleChangeEvent } from "../ha-automation-trigger-row";

@customElement("ha-automation-trigger-list")
export class HaTriggerList extends LitElement implements TriggerElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public trigger!: TriggerList;

  @property({ type: Boolean }) public disabled = false;

  @property({ type: Boolean }) public narrow = false;

  @property({ type: Boolean, attribute: "sidebar" }) public inSidebar = false;

  @property({ type: Boolean, attribute: "indent" }) public indent = false;

  @query("ha-automation-trigger")
  private _triggerElement?: HaAutomationTrigger;

  public static get defaultConfig(): TriggerList {
    return {
      triggers: [],
    };
  }

  private _schema = [{ name: "alias", selector: { text: {} } }] as const;

  protected render() {
    const triggers = ensureArray(this.trigger.triggers);

    return html`
      ${
        !this.indent
          ? html`<ha-form
              .hass=${this.hass}
              .data=${this.trigger}
              .schema=${this._schema}
              .disabled=${this.disabled}
              .computeLabel=${this._computeLabelCallback}
              @value-changed=${this._aliasChanged}
            ></ha-form>`
          : nothing
      }
      ${
        !this.inSidebar
          ? html`<ha-automation-trigger
              path-key="triggers"
              .triggers=${triggers}
              .hass=${this.hass}
              .disabled=${this.disabled}
              .narrow=${this.narrow}
              .optionsInSidebar=${this.indent}
              .name=${"triggers"}
              @value-changed=${this._valueChanged}
            ></ha-automation-trigger>`
          : nothing
      }
    `;
  }

  public expandAll() {
    this._triggerElement?.expandAll();
  }

  private _computeLabelCallback = (
    schema: SchemaUnion<typeof this._schema>
  ): string =>
    this.hass.localize(
      `ui.panel.config.automation.editor.triggers.type.list.${schema.name}`
    );

  private _aliasChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    const alias = ev.detail.value.alias as string | undefined;
    const value = { ...this.trigger };
    if (alias) {
      value.alias = alias;
    } else {
      delete value.alias;
    }
    fireEvent(this, "value-changed", { value });
  }

  private _valueChanged(ev: CustomEvent): void {
    handleChangeEvent(this, ev);
  }

  static styles = css`
    ha-form + ha-automation-trigger {
      display: block;
      margin-top: var(--ha-space-4);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-automation-trigger-list": HaTriggerList;
  }
}
