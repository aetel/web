
// SDIO host access to an ESP32-C6, for a host emulated elsewhere (the STM32 board of the page).
fn c6_bus<'a>(e: *mut Emu) -> Option<&'a mut esp32c6::bus::SocBus> {
    // SAFETY: the caller passes the handle esp32sim_new returned, and no other borrow is live.
    match unsafe { e.as_mut() }?.m {
        MachineKind::C6(ref mut m) => Some(&mut m.bus),
        _ => None,
    }
}

/// 0: answered, with the response in `out`; 1: no response; 2: this is not a C6.
#[no_mangle]
pub unsafe extern "C" fn esp32sim_sdio_command(e: *mut Emu, cmd: u32, arg: u32, out: *mut u32) -> u32 {
    let Some(bus) = c6_bus(e) else { return 2 };
    match bus.sdio_command(cmd as u8, arg) {
        Ok(emu_sd::SdResponse::Short(r)) => {
            // SAFETY: the caller provides one writable word.
            unsafe { *out = r };
            0
        }
        _ => 1,
    }
}

/// CMD53's data phase, after its command. 0 on success.
#[no_mangle]
pub unsafe extern "C" fn esp32sim_sdio_data(e: *mut Emu, write: u32, ptr: *mut u8, len: usize) -> u32 {
    let Some(bus) = c6_bus(e) else { return 2 };
    // SAFETY: the caller provides `len` bytes.
    let buf = unsafe { std::slice::from_raw_parts_mut(ptr, len) };
    let ok = if write != 0 { bus.sdio_write_data(buf, 0).is_ok() } else { bus.sdio_read_data(buf, 0).is_ok() };
    !ok as u32
}

/// 1 while the slave interrupts the host (DAT1 low).
#[no_mangle]
pub unsafe extern "C" fn esp32sim_sdio_interrupt(e: *mut Emu) -> u32 {
    c6_bus(e).is_some_and(|b| b.sdio_interrupt()) as u32
}
