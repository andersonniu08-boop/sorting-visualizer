use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug)]
pub enum SortEvent {
    Compare(usize, usize),
    Swap(usize, usize),
    Set(usize, u32),
    Sorted(usize),
}
