import mutations from './mutations'
import mutationTypes from './mutation-types'

describe('mutations', () => {
    describe('SHOW_ALERT', () => {
        it('Keeps the interrupt flag of the alert', () => {
            const state = { alert: {} }

            mutations[mutationTypes.SHOW_ALERT](state, { message: 'Done.', type: 'success', interrupt: true })

            expect(state.alert.message).toBe('Done.')
            expect(state.alert.interrupt).toBe(true)
        })

        it('Leaves interrupt undefined when the alert does not set it', () => {
            const state = { alert: {} }

            mutations[mutationTypes.SHOW_ALERT](state, { message: 'Done.', type: 'success' })

            expect(state.alert.interrupt).toBeUndefined()
        })
    })
})
