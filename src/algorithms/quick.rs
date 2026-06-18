use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    quick_sort(array, 0, n as isize - 1, events);

    for k in 0..n {
        events.push(SortEvent::Sorted(k));
    }
}

fn quick_sort(array: &mut [u32], low: isize, high: isize, events: &mut Vec<SortEvent>) {
    if low < high {
        let p = partition(array, low, high, events);
        quick_sort(array, low, p - 1, events);
        quick_sort(array, p + 1, high, events);
    }
}

fn partition(array: &mut [u32], low: isize, high: isize, events: &mut Vec<SortEvent>) -> isize {
    let pivot_val = array[high as usize];
    let mut i = low - 1;

    for j in low..high {
        events.push(SortEvent::Compare(j as usize, high as usize));
        if array[j as usize] <= pivot_val {
            i += 1;
            if i != j {
                array.swap(i as usize, j as usize);
                events.push(SortEvent::Swap(i as usize, j as usize));
            }
        }
    }

    let pivot_pos = (i + 1) as usize;
    if pivot_pos != high as usize {
        array.swap(pivot_pos, high as usize);
        events.push(SortEvent::Swap(pivot_pos, high as usize));
    }

    i + 1
}
