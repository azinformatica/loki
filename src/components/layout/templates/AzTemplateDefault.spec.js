import 'regenerator-runtime/runtime'
import AzTemplateDefault from './AzTemplateDefault'
import AzAlert from '../AzAlert'
import { createLocalVue, shallowMount } from '@vue/test-utils'
import Vuetify from 'vuetify'
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuetify)
const localVue = createLocalVue()
localVue.use(Vuex)

describe('AzTemplateDefault', () => {
    let wrapper

    const mountComponent = (propsData = {}) => {
        const store = new Vuex.Store({ state: { loki: { autoSave: { show: false } } } })
        return shallowMount(AzTemplateDefault, { localVue, store, propsData })
    }

    afterEach(() => {
        wrapper.destroy()
    })

    it('Does not change the menu button or the alert without accessible prop', () => {
        wrapper = mountComponent()

        expect(wrapper.find('.mobile_menu').attributes('aria-label')).toBeUndefined()
        expect(wrapper.findComponent(AzAlert).props('accessible')).toBe(false)
    })

    it('Names the menu button and enables the accessible alert with accessible prop', () => {
        wrapper = mountComponent({ accessible: true })

        expect(wrapper.find('.mobile_menu').attributes('aria-label')).toBe('Abrir menu')
        expect(wrapper.findComponent(AzAlert).props('accessible')).toBe(true)
    })

    it('Uses the menu button label passed by prop', () => {
        wrapper = mountComponent({ accessible: true, menuButtonLabel: 'Menu principal' })

        expect(wrapper.find('.mobile_menu').attributes('aria-label')).toBe('Menu principal')
    })
})
