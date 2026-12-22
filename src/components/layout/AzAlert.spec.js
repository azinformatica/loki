import 'regenerator-runtime/runtime'
import AzAlert from './AzAlert'
import { createLocalVue, shallowMount } from '@vue/test-utils'
import Vuetify from 'vuetify'
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuetify)
const localVue = createLocalVue()
localVue.use(Vuex)

describe('AzAlert', () => {
    let wrapper
    let store

    const mountComponent = (propsData = {}) => {
        store = new Vuex.Store({
            state: { loki: { alert: { message: '' } } },
            mutations: {
                showAlert(state, alert) {
                    state.loki.alert = alert
                },
            },
        })
        return shallowMount(AzAlert, { localVue, store, propsData })
    }

    const showAlert = async (alert) => {
        store.commit('showAlert', alert)
        await wrapper.vm.$nextTick()
    }

    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        wrapper.destroy()
        jest.useRealTimers()
    })

    describe('without accessible prop', () => {
        it('Renders only the snackbar, without live regions, status icon or close label', async () => {
            wrapper = mountComponent()
            await showAlert({ message: 'Agenda salva.', type: 'success' })

            expect(wrapper.vm.show).toBe(true)
            expect(wrapper.vm.text).toBe('Agenda salva.')
            expect(wrapper.find('[role="status"]').exists()).toBe(false)
            expect(wrapper.find('[role="alert"]').exists()).toBe(false)
            expect(wrapper.find('.az-alert-accessible').exists()).toBe(false)
            expect(wrapper.find('v-btn-stub').attributes('aria-label')).toBeUndefined()
        })

        it('Keeps the close icon color set in the alert', async () => {
            wrapper = mountComponent()
            await showAlert({ message: 'Erro.', type: 'error', iconColor: 'black' })

            expect(wrapper.find('v-icon-stub').attributes('color')).toBe('black')
        })
    })

    describe('with accessible prop', () => {
        it('Announces success in the polite live region', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: 'Agenda salva.', type: 'success' })
            jest.runAllTimers()
            await wrapper.vm.$nextTick()

            expect(wrapper.find('[role="status"]').text()).toBe('Agenda salva.')
            expect(wrapper.find('[role="alert"]').text()).toBe('')
        })

        it('Announces errors in the assertive live region', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: 'Não foi possível salvar.', type: 'error' })
            jest.runAllTimers()
            await wrapper.vm.$nextTick()

            expect(wrapper.find('[role="alert"]').text()).toBe('Não foi possível salvar.')
            expect(wrapper.find('[role="status"]').text()).toBe('')
        })

        it('Announces success in the assertive live region when the alert asks to interrupt', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: 'Importação concluída.', type: 'success', interrupt: true })
            jest.runAllTimers()
            await wrapper.vm.$nextTick()

            expect(wrapper.find('[role="alert"]').text()).toBe('Importação concluída.')
            expect(wrapper.find('[role="status"]').text()).toBe('')
        })

        it('Shows the status icon and names the close button', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: 'Agenda salva.', type: 'success' })

            expect(wrapper.vm.statusIcon).toBe('mdi-check-circle')
            expect(wrapper.find('v-btn-stub').attributes('aria-label')).toBe('Fechar mensagem')
        })

        it('Uses the icon set in the alert instead of the status icon', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: 'Atenção.', type: 'warning', icon: 'mdi-bell' })

            expect(wrapper.vm.statusIcon).toBe('mdi-bell')
        })

        it('Does not announce an alert without message', async () => {
            wrapper = mountComponent({ accessible: true })
            await showAlert({ message: '', type: 'success' })
            jest.runAllTimers()
            await wrapper.vm.$nextTick()

            expect(wrapper.vm.show).toBe(false)
            expect(wrapper.find('[role="status"]').text()).toBe('')
        })
    })
})
